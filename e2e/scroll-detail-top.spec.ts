import { expect, test } from '@playwright/test';

// 목록을 내린 상태에서 상세로 옮기면 상세가 맨 위부터 보여야 한다(푸터부터 보이던 결함).
// 실제 서버와 아래 자료가 있을 때만 돈다. E2E_SCROLL_DETAIL=1 과 E2E_BASE_URL 을 주고 이 파일만 실행한다.
// 경로는 E2E_SCROLL_{LIST,POST,ROOM,QUESTION,KOAN}_PATH 로 바꿀 수 있다.
const env = process.env;
const list = env.E2E_SCROLL_LIST_PATH ?? '/community/rooms/2';
const post = env.E2E_SCROLL_POST_PATH ?? '/community/144';
const room = env.E2E_SCROLL_ROOM_PATH ?? '/community/rooms/1';
const question = env.E2E_SCROLL_QUESTION_PATH ?? '/community/questions/4';
// [이름, 누른 주소, 도착 주소].
// 화두·개척지 상세 화면은 next.config.ts redirects 때문에 볼 수 없고 둘 다 /insights 목록에 닿는다.
// 같은 화면이라 화두 주소 하나만 본다. 두 상세의 첫 요소는 단위 시험 SCROLL-3 이 지킨다.
const details = [
  ['글 상세', post, post],
  ['방 상세', room, room],
  ['질문 상세', question, question],
  [
    '인사이트 목록(옛 화두 주소)',
    env.E2E_SCROLL_KOAN_PATH ?? '/insights/koans/1',
    '/insights',
  ],
] as const;

test.describe('상세 이동 스크롤', () => {
  // 낮은 폰 화면. 창이 높으면 짧은 상세는 스크롤이 생기지 않아 결함이 있어도 통과한다.
  test.use({ viewport: { width: 390, height: 600 } });

  // 광고·계측으로는 확인용 방문을 보내지 않는다.
  test.beforeEach(async ({ context }) => {
    await context.route(
      /facebook|googletagmanager|google-analytics|clarity|daumcdn|daangn|karrot|doubleclick|sentry/,
      (route) => route.abort(),
    );
  });

  test.skip(!env.E2E_SCROLL_DETAIL, '자료가 정해진 서버에서만 돈다');

  for (const [name, path, landed] of details) {
    test(`SCROLL-E2E ${name}은 맨 위부터 보인다`, async ({ page }) => {
      await page.goto(list, { waitUntil: 'networkidle' });
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(100);

      // 목록에 링크가 있으면 누르고, 없으면 같은 앱 라우터로 옮긴다(둘 다 클라이언트 이동).
      const link = page.locator(`a[href="${path}"]`).first();
      if (await link.count()) {
        await link.evaluate((element: HTMLAnchorElement) => element.click());
      } else {
        await page.evaluate((target) => {
          (
            window as unknown as {
              next: { router: { push: (href: string) => void } };
            }
          ).next.router.push(target);
        }, path);
      }
      await page.waitForURL((url) => url.pathname === landed);
      await page.waitForLoadState('networkidle');

      // 상세가 창보다 길어야 '맨 위' 판정에 뜻이 있다. 짧으면 통과가 아니라 실패다.
      await expect
        .poll(
          () =>
            page.evaluate(
              () => document.documentElement.scrollHeight - window.innerHeight,
            ),
          { message: `${path} 화면이 창보다 짧아 스크롤을 판정할 수 없다` },
        )
        .toBeGreaterThan(100);

      await expect
        .poll(() => page.evaluate(() => window.scrollY))
        .toBeLessThanOrEqual(5);
      console.info(
        `scrollY ${path} -> ${landed}: ${await page.evaluate(() => window.scrollY)}`,
      );
    });
  }
});
