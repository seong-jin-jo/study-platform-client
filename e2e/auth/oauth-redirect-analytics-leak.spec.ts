import { expect, type Page, test } from '@playwright/test';
import {
  type AnalyticsServer,
  startAnalyticsServer,
} from '../support/analytics-server';
import {
  BLOCK_REAL_PRODUCTION,
  PRODUCTION_ORIGIN,
  serveAsProduction,
} from '../support/production-origin';

/**
 * 로그인 복귀 주소(/redirection)의 액세스 토큰·회원 번호가 분석 도구로 나가지 않는지 본다.
 *
 * 배경(2026-11-13): 운영에서 이 주소가 열릴 때 GA4 page_view·scroll 요청의 dl(page_location)에
 * access-token 과 member-id 가 그대로 실려 GA4 에 저장됐다. 액세스 토큰 수명은 1시간이다.
 *
 * 분석 도메인으로 가는 요청은 전부 가로채 기록하고 아무것도 밖으로 보내지 않는다.
 * gtag.js·gtm.js 자리에는 저장소의 대역(support/gtag-stub.js)이 들어가, 뜨는 즉시 지금 주소를
 * 담은 수집 요청을 보낸다. 측정 ID 가 없는 빌드는 ID 를 넣은 서버를 따로 띄워 돌린다
 * (support/analytics-server.ts). 그래서 건너뜀이 없고, 수집이 0건이면 실패다.
 */
const ANALYTICS_HOST =
  /(google-analytics\.com|analytics\.google\.com|googletagmanager\.com|doubleclick\.net|clarity\.ms|facebook\.(com|net)|daangn\.com)/;
const LIBRARY_LOAD =
  /(googletagmanager\.com\/(gtag\/js|gtm\.js)|clarity\.ms\/tag\/|scripts\.clarity\.ms\/.*\.js|connect\.facebook\.net\/.*fbevents\.js|karrot-pixel\.business\.daangn\.com\/karrot-pixel\.js)/;

test.use(BLOCK_REAL_PRODUCTION);

let server: AnalyticsServer;
test.beforeAll(async () => {
  server = await startAnalyticsServer(
    process.env.E2E_BASE_URL ?? 'https://test.zeroone.it.kr',
  );
});
test.afterAll(() => {
  server?.stop();
});

const FAKE_TOKEN = 'FAKE.TOKEN.VALUE';
const MEMBER_ID = '999';

const base64Url = (value: object): string =>
  Buffer.from(JSON.stringify(value)).toString('base64url');

/**
 * 서명 없는 JWT. 클라이언트는 서명을 검증하지 않고 payload 의 memberId 와 redirect 의
 * member-id 가 같은지만 본다(writeExistingMemberSession). 실제 토큰이 아니다.
 */
const buildUnsignedJwt = (): string =>
  [
    base64Url({ alg: 'none', typ: 'JWT' }),
    base64Url({
      memberId: Number(MEMBER_ID),
      roleIds: ['ROLE_MEMBER'],
      exp: Math.floor(Date.now() / 1000) + 3600,
    }),
    'unsigned',
  ].join('.');

const buildRedirectPath = (accessToken: string): string =>
  '/redirection?type=oauth2&is-success=true&is-guest=false&auth-vendor=google' +
  `&access-token=${accessToken}&member-id=${MEMBER_ID}`;

const leaks = (text: string, extraNeedle?: string): boolean =>
  /FAKE\.TOKEN/.test(text) ||
  /member-id(=|%3D)999/i.test(text) ||
  /access-token/i.test(text) ||
  (extraNeedle !== undefined && text.includes(extraNeedle));

interface Intercepted {
  url: string;
  body: string;
  kind: 'library' | 'collect';
}

/** 분석 도메인 요청을 가로채 기록한다. 밖으로 보내는 것은 없다. */
const interceptAnalytics = async (page: Page): Promise<Intercepted[]> => {
  const seen: Intercepted[] = [];

  await page.route(ANALYTICS_HOST, async (route) => {
    const request = route.request();
    const url = request.url();
    const isLibrary = LIBRARY_LOAD.test(url) && request.method() === 'GET';
    seen.push({
      url,
      body: request.postData() ?? '',
      kind: isLibrary ? 'library' : 'collect',
    });
    if (isLibrary) {
      // gtag.js·gtm.js 는 production-origin 의 그물이 대역으로 채운다. 광고 픽셀·Clarity 는
      // 빈 응답이다. 요청 주소는 위에서 이미 기록했다.
      if (/googletagmanager\.com/.test(url)) {
        await route.fallback();
      } else {
        await route.fulfill({ status: 204, body: '' });
      }

      return;
    }
    await route.abort();
  });

  return seen;
};

/** 분석 수집 요청이 나갈 때까지 기다린다. 0건이면 실패한다. */
const waitForAnalyticsCollect = async (
  page: Page,
  seen: Intercepted[],
): Promise<void> => {
  // 이미 지나간 요청도 세도록 기록을 본다.
  await expect
    .poll(() => seen.some((request) => request.kind === 'collect'), {
      message: '분석 수집 요청이 0건이다',
      timeout: 20000,
    })
    .toBe(true);
  // 같은 묶음의 후속 요청(scroll 등)이 큐에서 나올 짧은 여유. mouse.wheel 은 화면이
  // 옮겨 가는 중이면 끝나지 않아 쓰지 않는다. 옮겨 가는 순간의 실패는 넘긴다.
  await page.evaluate(() => window.scrollBy(0, 600)).catch(() => {});
  await page.waitForTimeout(2000);
};

const expectNoLeak = (
  seen: Intercepted[],
  page: Page,
  addressBarUrls: string[],
  extraNeedle?: string,
): void => {
  const collected = seen.filter((request) => request.kind === 'collect');
  console.info(
    `[analytics] intercepted=${seen.length} library=${seen.length - collected.length} collect=${collected.length}`,
  );

  expect(collected.length).toBeGreaterThan(0);

  for (const request of seen) {
    expect(leaks(request.url, extraNeedle), `URL 유출: ${request.url}`).toBe(
      false,
    );
    expect(leaks(request.body, extraNeedle), `본문 유출: ${request.url}`).toBe(
      false,
    );
  }

  expect(leaks(page.url(), extraNeedle), `주소창 유출: ${page.url()}`).toBe(
    false,
  );
  // 복귀 직후 첫 문서 이동 이후의 어떤 주소 변경에도 토큰이 다시 나타나면 안 된다.
  for (const url of addressBarUrls.slice(1)) {
    expect(leaks(url, extraNeedle), `이동 주소 유출: ${url}`).toBe(false);
  }
};

test.describe('OAuth 복귀 주소의 분석 도구 유출 차단', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  let assertNothingSent: () => Promise<void>;
  test.beforeEach(async ({ context }) => {
    assertNothingSent = await serveAsProduction(context, server.origin);
  });
  test.afterEach(async () => {
    await assertNothingSent();
  });

  test('/redirection 에서 토큰·member-id 가 분석 요청과 주소창에 남지 않는다 (해석 불가 토큰)', async ({
    page,
  }) => {
    const seen = await interceptAnalytics(page);
    const addressBarUrls: string[] = [];
    page.on('framenavigated', (frame) => {
      if (frame === page.mainFrame()) addressBarUrls.push(frame.url());
    });

    await page.goto(`${PRODUCTION_ORIGIN}${buildRedirectPath(FAKE_TOKEN)}`, {
      waitUntil: 'domcontentloaded',
    });
    // 해석 못 하는 토큰은 세션을 지우고 로그인 화면으로 간다. 그 화면까지의 요청을 본다.
    // 문서가 잇달아 옮겨 가므로 waitForURL 대신 지금 주소를 본다.
    await expect.poll(() => new URL(page.url()).pathname).toBe('/login');
    await waitForAnalyticsCollect(page, seen);

    // 옮겨 간 화면도 운영 주소여야 분석 로더가 돈다.
    expect(new URL(page.url()).origin).toBe(PRODUCTION_ORIGIN);
    expectNoLeak(seen, page, addressBarUrls);
  });

  test('정상 토큰 로그인 복귀: 보관값 경로로 로그인이 끝나고 토큰·member-id 가 어디에도 새지 않는다', async ({
    page,
    context,
  }) => {
    const jwt = buildUnsignedJwt();
    const seen = await interceptAnalytics(page);
    const addressBarUrls: string[] = [];
    page.on('framenavigated', (frame) => {
      if (frame === page.mainFrame()) addressBarUrls.push(frame.url());
    });

    await page.goto(`${PRODUCTION_ORIGIN}${buildRedirectPath(jwt)}`, {
      waitUntil: 'domcontentloaded',
    });

    // ① 다음 화면에 도착한다(/redirection 을 벗어난다). /class 등의 데이터 API 가 로컬에서
    //    실패해도 도착한 URL 로 판정한다.
    await page.waitForURL((url) => url.pathname !== '/redirection', {
      timeout: 60000,
    });
    expect(new URL(page.url()).pathname).not.toBe('/login');

    // ③ 세션 쿠키가 저장됐다(토큰 값 자체와 회원 번호).
    const cookies = await context.cookies();
    expect(cookies.some((cookie) => cookie.value === jwt)).toBe(true);
    expect(cookies.some((cookie) => cookie.value === MEMBER_ID)).toBe(true);

    await waitForAnalyticsCollect(page, seen);

    // ② 주소창과 모든 분석 요청에 토큰·member-id 가 없다(JWT 문자열 자체도 검사).
    expectNoLeak(seen, page, addressBarUrls, jwt);
  });
});
