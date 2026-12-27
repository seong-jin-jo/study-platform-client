import { type BrowserContext, expect, type Request } from '@playwright/test';

/**
 * 광고·통계 로더는 운영 주소에서만 돈다(analytics-host.ts). 시험은 브라우저 주소만
 * 운영으로 두고, 응답은 시험 서버에서 받아 채운다. 실제 운영에는 아무것도 가지 않는다.
 */
export const PRODUCTION_ORIGIN = 'https://www.zeroone.it.kr';

// 분석·광고 사업자의 도메인. 끝의 로그에서 이 도메인 요청 수를 따로 센다.
const AD_DOMAINS = [
  'google-analytics.com',
  'analytics.google.com',
  'googletagmanager.com',
  'doubleclick.net',
  'facebook.net',
  'facebook.com',
  'clarity.ms',
  'daangn.com',
  'karrotmarket.com',
  'karrotpay.com',
];

/**
 * 로컬 밖은 전부 이름 풀이에서 0.0.0.0 으로 보낸다. route 를 빠져나가도 못 나간다.
 * launchOptions 는 파일 최상위 test.use 로만 줄 수 있다.
 */
export const BLOCK_REAL_PRODUCTION = {
  launchOptions: {
    args: [
      '--host-resolver-rules=MAP * 0.0.0.0, EXCLUDE 127.0.0.1, EXCLUDE localhost',
    ],
  },
  // 서비스 워커가 보내는 요청은 route 를 거치지 않는다.
  serviceWorkers: 'block' as const,
};

// gtag.js·gtm.js 자리에는 저장소의 대역을 준다. 실제 라이브러리는 받지 않는다.
const TAG_LIBRARY = /^https:\/\/www\.googletagmanager\.com\/(gtag\/js|gtm\.js)/;
const TAG_STUB = 'e2e/support/gtag-stub.js';

const ANALYTICS_DOMAIN = new RegExp(
  `(^|\\.)(${AD_DOMAINS.join('|').replaceAll('.', '\\.')})$`,
);

/**
 * 첫 goto 전에 부른다. 운영 주소 요청은 upstreamOrigin 에서 받아 채우고, 그 밖의 요청은
 * 여기서 빈 응답으로 끝낸다. 돌려주는 함수는 시험 끝에 불러, 로컬(127.0.0.1) 밖의 서버가
 * 응답한 요청을 세어 한 줄 남긴다. 분석이든 아니든 0건이 아니면 실패한다.
 */
export const serveAsProduction = async (
  context: BrowserContext,
  upstreamOrigin: string,
): Promise<() => Promise<void>> => {
  const seen: Request[] = [];
  context.on('request', (request) => {
    if (request.url().startsWith('http')) seen.push(request);
  });
  // 나중에 건 route 가 먼저 잡는다. 이 그물은 가장 먼저 건다. 운영 주소 밖으로 가는 요청
  // (백엔드 API, 광고 도메인, 외부 글꼴 등)은 서버 없이 여기서 끝난다.
  await context.route('**/*', async (route) => {
    const request = route.request();
    if (TAG_LIBRARY.test(request.url())) {
      await route.fulfill({
        path: TAG_STUB,
        contentType: 'application/javascript',
      });
      return;
    }
    const headers = {
      'access-control-allow-origin': PRODUCTION_ORIGIN,
      'access-control-allow-credentials': 'true',
      'access-control-allow-headers': 'authorization,content-type',
      'access-control-allow-methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
    };
    const isApiCall = ['fetch', 'xhr'].includes(request.resourceType());
    if (isApiCall && request.method() !== 'OPTIONS') {
      await route.fulfill({
        status: 200,
        headers,
        contentType: 'application/json',
        body: JSON.stringify({ content: {} }),
      });
      return;
    }
    await route.fulfill({ status: 204, headers, body: '' });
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
      let target = new URL(location, url);
      // 앱은 Host 머리글로 절대 주소를 만든다(https 를 붙이기도 한다). 호스트로 견준다.
      // host 만 바꾸면 시험 서버의 포트가 남으므로 주소를 새로 만든다.
      if (target.host === new URL(upstreamOrigin).host) {
        target = new URL(
          `${target.pathname}${target.search}${target.hash}`,
          PRODUCTION_ORIGIN,
        );
      }
      // 3xx 의 길이 머리글을 그대로 두면 아래 문서가 잘린다. 쿠키만 옮긴다.
      const cookies = response.headers()['set-cookie'];
      await route.fulfill({
        status: 200,
        headers: {
          ...(cookies ? { 'set-cookie': cookies } : {}),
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
