import { describe, expect, it, vi } from 'vitest';

vi.mock('@/api/product/article-access', () => ({
  getInsightArticleMeta: vi.fn(),
}));
vi.mock('@/components/insights/insight-listing.server', () => ({
  withDetailTimeout: <T>(task: Promise<T>) => task,
}));

const { buildArticleMetadata, firstParagraph } = await import(
  './insight-article-seo'
);

const document = {
  title: '서버 장애 기록',
  publicSummary: '',
  canonicalPath: '/insights/server-down',
  coverUrl: null,
  updatedAt: '2026-12-24T09:00:00+09:00',
} as Parameters<typeof buildArticleMetadata>[0];

describe('글 메타', () => {
  it('요약이 비면 쓰는 첫 문단은 제목·표를 건너뛰고 마크다운 기호를 뗀다', () => {
    expect(
      firstParagraph([
        {
          __component: 'shared.rich-text',
          body: '## 요약\n\n| a |\n\n서버가 **백업 중** [멈춘](https://example.com) 기록.',
        },
      ]),
    ).toBe('서버가 백업 중 멈춘 기록.');
    expect(firstParagraph(undefined)).toBe('');
  });

  it('표지가 없으면 글별 공유 카드를 og:image 로 낸다', () => {
    const metadata = buildArticleMetadata(document);
    expect(metadata.openGraph?.images).toEqual([
      'https://www.zeroone.it.kr/og/insights/server-down.png',
    ]);
  });
});
