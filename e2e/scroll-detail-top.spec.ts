import { expect, test } from '@playwright/test';

// 목록을 내린 상태에서 상세로 옮기면 상세가 맨 위부터 보여야 한다(푸터부터 보이던 결함).
// 실제 서버와 아래 자료가 있을 때만 돈다. E2E_SCROLL_DETAIL=1 과 E2E_BASE_URL 을 주고 이 파일만 실행한다.
const list = process.env.E2E_SCROLL_LIST_PATH ?? '/community/rooms/2';
// [이름, 누른 주소, 도착 주소]. 화두·개척지는 next.config.ts redirects 가 /insights 로 보낸다.
const details = [
  ['글', '/community/144', '/community/144'],
  ['방', '/community/rooms/1', '/community/rooms/1'],
  ['질문', '/community/questions/4', '/community/questions/4'],
  ['화두', '/insights/koans/1', '/insights'],
  ['개척지', '/insights/land/database', '/insights'],
] as const;

test.describe('상세 이동 스크롤', () => {
  // 광고·계측으로는 확인용 방문을 보내지 않는다.
  test.beforeEach(async ({ context }) => {
    await context.route(
      /facebook|googletagmanager|google-analytics|clarity|daumcdn|daangn|karrot|doubleclick|sentry/,
      (route) => route.abort(),
    );
  });

  test.skip(!process.env.E2E_SCROLL_DETAIL, '자료가 정해진 서버에서만 돈다');

  for (const [name, path, landed] of details) {
    test(`SCROLL-E2E ${name} 상세는 맨 위부터 보인다`, async ({ page }) => {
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

      await expect
        .poll(() => page.evaluate(() => window.scrollY))
        .toBeLessThanOrEqual(5);
      console.info(
        `scrollY ${path} -> ${landed}: ${await page.evaluate(() => window.scrollY)}`,
      );
    });
  }
});
