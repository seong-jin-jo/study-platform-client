import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

// 0024: 섬 지도 화면에만 있던 인사이트 광고 칸이 글 목록 화면에도 있어야 한다.
vi.mock('next/image', () => ({
  default: ({ alt = '' }: { alt?: string }) => createElement('img', { alt }),
}));
vi.mock('next/link', () => ({
  default: ({ children, ...props }: Record<string, unknown>) =>
    createElement('a', props, children as never),
}));
vi.mock('next/script', () => ({ default: () => null }));
vi.mock('@/api/endpoints/seo/insight-seo.server', () => ({
  getInsightMapForSeo: async () => [
    {
      islandId: 1,
      name: '주제',
      presentationTier: 'NEW',
      articles: [
        'ai-agent-harness-17-weeks',
        'onprem-server-memory-outage-postmortem',
        'claude-code-vs-codex-comparison',
      ].map((slug) => ({
        documentId: `doc-${slug}`,
        slug,
        title: slug,
        description: '요약',
      })),
    },
  ],
  getInsightSitemapResourcesInServer: async () => [],
}));

const { default: InsightsPage } = await import('./page');

describe('인사이트 목록 광고 칸', () => {
  it('0024-5 광고 칸 1개가 마지막 글 아래에 있고 AD 라벨이 없다', async () => {
    const html = renderToStaticMarkup(await InsightsPage());
    const slot = 'data-testid="ad-slot-insights"';

    expect(html.split(slot)).toHaveLength(2);
    expect(html.indexOf(slot)).toBeGreaterThan(
      html.lastIndexOf('data-testid="insight-article-item"'),
    );
    expect(html).not.toMatch(/>\s*AD\s*</);
  });
});
