import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import type { HomeDiscoveryFeed } from '@/types/retention/contracts';

vi.mock('next/image', () => ({
  default: ({ alt = '', ...props }: Record<string, unknown>) =>
    createElement('img', { ...props, alt }),
}));
vi.mock('next/link', () => ({
  default: ({ children, ...props }: Record<string, unknown>) =>
    createElement('a', props, children as never),
}));

const insight = (slug: string, title: string) =>
  ({
    type: 'INSIGHT_ARTICLE',
    id: `insight:${slug}`,
    documentId: slug,
    slug,
    title,
    excerpt: '요약',
    stats: { viewCount: 1, helpfulCount: 0 },
  }) as HomeDiscoveryFeed['items'][number];

describe('홈 추천 칸 링크 계약', () => {
  it('REC-01 진짜 slug 가 있는 인사이트는 /insights/<slug> 로 연결한다', async () => {
    const { default: Slot } = await import('./home-recommendation-slot');
    const markup = renderToStaticMarkup(
      createElement(Slot, {
        items: [insight('index-made-query-slower', '인덱스가 쿼리를 느리게')],
      }),
    );
    expect(markup).toContain('href="/insights/index-made-query-slower"');
  });

  it('REC-02 비회원 피드의 숫자 id slug(커뮤니티 글 id)는 추천하지 않고 빈 자리로 둔다', async () => {
    const { default: Slot } = await import('./home-recommendation-slot');
    const markup = renderToStaticMarkup(
      createElement(Slot, { items: [insight('432', '커뮤니티 글')] }),
    );
    expect(markup).not.toContain('/insights/432');
    expect(markup).toContain('여기는 나중에 채워질 자리예요.');
  });
});
