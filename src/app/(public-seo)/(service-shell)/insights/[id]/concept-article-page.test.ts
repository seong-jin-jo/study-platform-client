import { describe, expect, it, vi } from 'vitest';

// 0024: 개념글은 목록에서만 빠진다. 개별 주소는 허용 목록과 무관하게 열려야 한다.
const notFound = vi.fn(() => {
  throw new Error('NOT_FOUND');
});
vi.mock('next/navigation', () => ({ notFound }));
vi.mock('@/api/endpoints/seo/insight-seo.server', () => ({
  getArticleForSeo: async (slug: string) =>
    slug === 'api-key'
      ? {
          documentId: 'doc-api-key',
          title: 'API키',
          publicSummary: '요약',
          canonicalPath: '/insights/api-key',
          coverUrl: null,
          updatedAt: '2026-09-01T00:00:00+09:00',
          isAccessibleForFree: true,
          author: { name: 'ZERO-ONE' },
          island: { slug: 'basics' },
        }
      : undefined,
}));
vi.mock('@/api/product/article-access', () => ({
  ArticleAccessError: class extends Error {},
  resolveArticleAccess: async () => ({
    state: 'FREE',
    meta: { documentId: 'doc-api-key' },
  }),
  fetchPublicArticleBodyByDocumentId: async () => ({
    blocks: [{ __component: 'shared.rich-text', body: '본문' }],
  }),
}));
vi.mock('@/app/(service)/insights/ui/blog-detail-page', () => ({
  default: () => null,
}));
vi.mock('@/app/(service)/insights/ui/gated-article-client', () => ({
  default: () => null,
}));
vi.mock('@/components/common/seo/json-ld', () => ({ JsonLd: () => null }));
vi.mock('@/components/insights/insight-core-event-trackers', () => ({
  ArticleViewTracker: () => null,
}));

const { default: InsightArticlePage, generateMetadata } = await import(
  './page'
);

describe('개념글 상세 주소', () => {
  const params = Promise.resolve({ id: 'api-key' });

  it('0024-3 /insights/api-key 는 404 없이 열리고 색인 대상이다', async () => {
    await expect(InsightArticlePage({ params })).resolves.toBeTruthy();
    await expect(generateMetadata({ params })).resolves.toMatchObject({
      alternates: { canonical: 'https://www.zeroone.it.kr/insights/api-key' },
      robots: { index: true },
    });
    expect(notFound).not.toHaveBeenCalled();
  });

  it('0024-4 없는 글 주소는 404 다', async () => {
    await expect(
      InsightArticlePage({ params: Promise.resolve({ id: 'no-such' }) }),
    ).rejects.toThrow('NOT_FOUND');
  });
});
