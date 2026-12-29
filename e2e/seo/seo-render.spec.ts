import { expect, test } from '@playwright/test';

// 검색 봇이 받는 첫 HTML 을 본다(스크립트 실행 전).
const BOT = 'Mozilla/5.0 (compatible; OAI-SearchBot/1.0)';

const jsonLdTypes = (html: string) =>
  [
    ...html.matchAll(
      /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,
    ),
  ].map((match) => JSON.parse(match[1])['@type'] as string);

test('seo-0018 P2: 홈 첫 HTML 에 소개와 챌린지 링크가 있다', async ({
  request,
}) => {
  const html = await (
    await request.get('/', { headers: { 'User-Agent': BOT } })
  ).text();

  expect(html).toContain('클로드 코드 1:1 챌린지');
  expect(html).toContain('href="/class/claude-code-challenge"');
  expect(jsonLdTypes(html)).toContain('Organization');
});

test('seo-0018 P3: 판매면에 Course 와 FAQPage 가 있다', async ({ page }) => {
  await page.route(
    /facebook|karrot|googletagmanager|google-analytics|clarity\.ms|doubleclick/,
    (route) => route.abort(),
  );
  const response = await page.goto('/class/claude-code-challenge');
  const types = jsonLdTypes((await response?.text()) ?? '');

  expect(types).toEqual(expect.arrayContaining(['Course', 'FAQPage']));
  await expect(page.getByText('강의 영상이 있나요?')).toBeVisible();
});

test('seo-0018 P2: 390 폭 홈이 가로로 넘치지 않는다', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route(
    /facebook|karrot|googletagmanager|google-analytics|clarity\.ms|doubleclick/,
    (route) => route.abort(),
  );
  await page.goto('/');

  const intro = page.getByTestId('home-server-intro');
  await expect(intro).toBeVisible();
  // 기존 히어로 배너가 첫 화면에 남고, 소개는 첫 화면 밖 아래에 있다.
  const hero = page.locator('h1').first();
  await expect(hero).toBeInViewport();
  await expect(intro).not.toBeInViewport();
  const firstInDocument = await page
    .locator('h1, [data-testid="home-server-intro"]')
    .first()
    .evaluate((node) => node.tagName);
  expect(firstInDocument).toBe('H1');
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});
