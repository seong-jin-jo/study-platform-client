import { expect, test } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const outputRoot =
  process.env.E2E_HOME_NEWS_OUTPUT_DIR ??
  path.resolve('test-results/home-news-web');
const requiredCaptureWidths = new Set([390, 768, 1280]);
const verificationWidths = [
  360, 390, 412, 600, 700, 768, 780, 820, 900, 1000, 1280,
];

const posts = Array.from({ length: 4 }, (_, index) => ({
  postId: index + 1,
  revision: 1,
  board: 'free',
  title: `바이브코딩 실전 질문 ${index + 1}`,
  excerpt: '혼자 막힌 지점을 함께 해결한 기록입니다.',
  previewImageUrl: null,
  previewImageAlt: null,
  author: {
    memberId: index + 1,
    name: `메이커 ${index + 1}`,
    profileImageUrl: null,
    role: null,
  },
  stats: { viewCount: 120, likeCount: 18, commentCount: 4 },
  viewer: { isAuthenticated: false, canEdit: false, canDelete: false },
  createdAt: '2026-11-26T09:00:00+09:00',
  updatedAt: '2026-11-26T09:00:00+09:00',
}));

const newsItem = {
  newsId: 101,
  title: 'React 서버 컴포넌트 운영 패턴이 공개됐어요',
  summary: '실제 서비스에서 캐시와 스트리밍을 함께 다루는 방법을 정리했어요.',
  domain: 'example.com',
  originalUrl: 'https://example.com/react-server-components',
  sourceLabel: 'Example Dev',
  sourceType: 'OPS_PICK',
  publishedAt: '2026-11-26T10:00:00+09:00',
  helpfulCount: 37,
  commentCount: 6,
  myHelpful: false,
};

test.describe('홈 IT 소식 웹 화면 @responsive', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('모바일 전 폭과 1280px에서 렌더하고 390·768·1280px를 캡처한다', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') consoleErrors.push(message.text());
    });
    page.on('pageerror', (error) => pageErrors.push(error.message));

    await page.route('**/api/v1/**', async (route) => {
      const requestUrl = new URL(route.request().url());
      const content = (() => {
        if (requestUrl.pathname === '/api/v1/community/posts') {
          return {
            popularItems: posts,
            items: posts,
            page: 1,
            size: 5,
            totalElements: posts.length,
            totalPages: 1,
            hasNext: false,
            hasPrevious: false,
            totalPostCount: posts.length,
          };
        }
        if (requestUrl.pathname === '/api/v1/community/rooms') {
          return { activeRoomLimit: 3, myRooms: [], exploreRooms: [] };
        }
        if (requestUrl.pathname === '/api/v1/home/public-feed') {
          return {
            topInsights: [],
            activeRooms: [],
            newMembersWeek: { total: 0, byInterest: [] },
            hotQuestions: [],
          };
        }
        if (requestUrl.pathname === '/api/v1/home/news') {
          return {
            enabled: true,
            bundles: [
              {
                bundleIndex: 0,
                featuredNewsId: newsItem.newsId,
                featuredHeading: '오늘 가장 도움된 소식',
                items: [newsItem],
              },
            ],
            more: { items: [], remaining: 0 },
          };
        }
        return undefined;
      })();

      if (content === undefined) {
        await route.continue();
        return;
      }

      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ content, statusCode: 200, message: 'OK' }),
      });
    });

    await mkdir(outputRoot, { recursive: true });
    for (const width of verificationWidths) {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
      await page.goto('/', { waitUntil: 'domcontentloaded' });
      await expect(page.getByTestId('home-news-bundle')).toHaveCount(0);
      const card = page.getByTestId('home-news-item').first();
      await expect(card).toBeVisible();
      const original = card.getByRole('link', { name: /원문 보기/ });
      await expect(original).toHaveAttribute(
        'rel',
        'noopener noreferrer nofollow ugc',
      );
      const originalBox = await original.boundingBox();
      expect(originalBox?.height).toBeGreaterThanOrEqual(44);
      await expect(
        page.getByRole('link', { name: '소식 더 보기' }),
      ).toHaveAttribute('href', '/news');
      const undersizedText = await card
        .locator('p, span, a, button')
        .evaluateAll((elements) =>
          elements.flatMap((element) => {
            const rect = element.getBoundingClientRect();
            const fontSize = Number.parseFloat(
              window.getComputedStyle(element).fontSize,
            );
            return element.textContent?.trim() &&
              rect.width > 0 &&
              rect.height > 0 &&
              fontSize < 13
              ? [`${element.tagName.toLowerCase()}:${fontSize}`]
              : [];
          }),
        );
      expect(undersizedText).toEqual([]);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
      ).toBe(true);
      if (requiredCaptureWidths.has(width)) {
        await page.screenshot({
          path: path.join(outputRoot, `home-news-${width}.png`),
          fullPage: true,
        });
      }
    }

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });
});
