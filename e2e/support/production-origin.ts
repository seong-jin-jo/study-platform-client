import { existsSync } from 'node:fs';
import { type BrowserContext, expect, type Request } from '@playwright/test';

/**
 * 광고·통계 로더는 운영 주소에서만 돈다(analytics-host.ts). 시험은 브라우저 주소만
 * 운영으로 두고, 응답은 시험 서버에서 받아 채운다. 실제 운영에는 아무것도 가지 않는다.
 */
export const PRODUCTION_ORIGIN = 'https://www.zeroone.it.kr';

// 분석·광고 사업자의 도메인. route 를 빠져나가도 이름 풀이에서 막혀 밖으로 못 나간다.
const AD_DOMAINS = [
  'google-analytics.com',
  'analytics.google.com',
  'doubleclick.net',
  'facebook.net',
  'facebook.com',
  'clarity.ms',
  'daangn.com',
  'karrotmarket.com',
  'karrotpay.com',
];
/**
 * 태그 라이브러리(gtag.js)를 미리 받아 둔 파일. 주면 브라우저는 googletagmanager.com 에도
 * 나가지 않는다. 없으면 라이브러리 내려받기만 나간다(수집 요청은 어느 쪽이든 막는다).
 */
const LIBRARY_FILE = process.env.E2E_GTAG_JS_FILE;
const libraryFile =
  LIBRARY_FILE && existsSync(LIBRARY_FILE) ? LIBRARY_FILE : undefined;
// 로컬 밖은 전부 이름 풀이에서 0.0.0.0 으로 보낸다. route 를 빠져나가도 못 나간다.
// 파일이 없을 때만 gtag.js 를 받도록 googletagmanager.com 을 연다.
const resolverRules = [
  'MAP * 0.0.0.0',
  'EXCLUDE 127.0.0.1',
  'EXCLUDE localhost',
  ...(libraryFile ? [] : ['EXCLUDE www.googletagmanager.com']),
].join(', ');

/**
 * page.route 를 빠져나간 요청도 실제 운영·광고 계정에 닿지 않게 이름 풀이를 막는다.
 * launchOptions 는 파일 최상위 test.use 로만 줄 수 있다.
 */
export const BLOCK_REAL_PRODUCTION = {
  launchOptions: {
    args: [`--host-resolver-rules=${resolverRules}`],
  },
  // 서비스 워커가 보내는 요청은 route 를 거치지 않는다.
  serviceWorkers: 'block' as const,
};

const LOCAL_HOSTS = new Set(['127.0.0.1', 'localhost']);
// 태그 라이브러리를 받는 요청만 밖으로 보낸다. 광고 픽셀 라이브러리는 받지 않는다.
const TAG_LIBRARY = /^https:\/\/www\.googletagmanager\.com\/(gtag\/js|gtm\.js)/;

const ANALYTICS_DOMAIN = new RegExp(
  `(^|\\.)(${[...AD_DOMAINS, 'googletagmanager.com'].join('|').replaceAll('.', '\\.')})$`,
);

/**
 * 첫 goto 전에 부른다. 돌려주는 함수는 시험 끝에 불러 분석 도메인으로 실제 나간 요청
 * (서버 주소가 있는 응답)을 세고 한 줄 남긴다. 0건이 아니면 실패한다.
 */
export const serveAsProduction = async (
  context: BrowserContext,
  upstreamOrigin: string,
): Promise<() => Promise<void>> => {
  const seen: Request[] = [];
  context.on('request', (request) => {
    if (request.url().startsWith('http')) seen.push(request);
  });
  // 나중에 건 route 가 먼저 잡는다. 이 그물은 가장 먼저 건다.
  await context.route('**/*', async (route) => {
    const url = route.request().url();
    if (TAG_LIBRARY.test(url) && libraryFile) {
      await route.fulfill({
        path: libraryFile,
        contentType: 'application/javascript',
      });
      return;
    }
    if (LOCAL_HOSTS.has(new URL(url).hostname) || TAG_LIBRARY.test(url)) {
      await route.continue();
      return;
    }
    await route.fulfill({
      status: 204,
      headers: {
        'access-control-allow-origin': PRODUCTION_ORIGIN,
        'access-control-allow-credentials': 'true',
      },
      body: '',
    });
  });

  await context.route(`${PRODUCTION_ORIGIN}/**`, async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const headers = await request.allHeaders();
    for (const name of Object.keys(headers)) {
      if (name.startsWith(':') || name === 'host') delete headers[name];
    }
    const response = await route.fetch({
      url: `${upstreamOrigin}${url.pathname}${url.search}`,
      headers,
      maxRedirects: 0,
      // 시험 서버가 유휴 연결을 끊는 순간(ECONNRESET)은 다시 보낸다.
      maxRetries: 3,
    });
    const location = response.headers().location;
    // 3xx 를 그대로 돌려주면 다음 요청이 route 를 거치지 않는다. 문서가 스스로 옮겨 가게 한다.
    if (location && response.status() >= 300 && response.status() < 400) {
      const target = new URL(location, url);
      // 앱은 Host 머리글로 절대 주소를 만든다(https 를 붙이기도 한다). 호스트로 견준다.
      if (target.host === new URL(upstreamOrigin).host) {
        target.protocol = 'https:';
        target.host = new URL(PRODUCTION_ORIGIN).host;
      }
      await route.fulfill({
        status: 200,
        headers: {
          ...response.headers(),
          'content-type': 'text/html; charset=utf-8',
        },
        body: `<script>location.replace(${JSON.stringify(target.href)})</script>`,
      });
      return;
    }
    await route.fulfill({ response });
  });

  return async () => {
    const sent: string[] = [];
    let loopback = 0;
    let analytics = 0;
    // 한꺼번에 묻는다. 하나씩 물으면 응답이 안 온 요청마다 기다려 시험 제한시간을 넘긴다.
    await Promise.all(
      seen.map(async (request) => {
        const { hostname } = new URL(request.url());
        if (ANALYTICS_DOMAIN.test(hostname)) analytics += 1;
        const response = await Promise.race([
          request.response().catch(() => null),
          new Promise<null>((resolve) => setTimeout(() => resolve(null), 1000)),
        ]);
        // route 로 채운 응답과 막힌 요청에는 서버 주소가 없다.
        const address = response && (await response.serverAddr());
        if (!address) return;
        if (address.ipAddress === '127.0.0.1') loopback += 1;
        else sent.push(hostname);
      }),
    );
    console.info(
      `[egress] requests=${seen.length} analytics=${analytics} sent-outside=${sent.length} loopback=${loopback} ${[...new Set(sent)].join(',')}`,
    );
    await context.unrouteAll({ behavior: 'ignoreErrors' });
    expect(sent.length, `밖으로 나간 요청: ${sent.join(',')}`).toBe(0);
  };
};
