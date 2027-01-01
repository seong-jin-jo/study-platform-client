import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

const api = vi.hoisted(() => ({
  map: vi.fn(),
  dates: vi.fn(),
}));
// 캐시 래퍼는 Next 런타임이 있어야 돌므로 그대로 통과시킨다.
vi.mock('next/cache', () => ({
  unstable_cache: <T>(load: T) => load,
}));
vi.mock('@/api/endpoints/seo/insight-seo.server', () => ({
  getInsightMapForSeo: api.map,
  getInsightSitemapResourcesInServer: api.dates,
}));

import HomeServerIntro, { HomeLatestArticles } from './home-server-intro';

const renderList = async () => {
  const list = await HomeLatestArticles();
  return list ? renderToStaticMarkup(list) : '';
};

describe('HomeServerIntro', () => {
  it('seo-0018 P2: 소개와 최신 글 3개의 제목·링크를 서버에서 그린다', async () => {
    api.map.mockResolvedValue([
      {
        name: '섬',
        presentationTier: 'LAND',
        articles: [1, 2, 3, 4].map((n) => ({
          documentId: `d${n}`,
          slug: `post-${n}`,
          title: `글 ${n}`,
          description: '',
          coverUrl: null,
        })),
      },
    ]);
    api.dates.mockResolvedValue(
      [1, 2, 3, 4].map((n) => ({
        resourceKey: `d${n}`,
        updatedAt: `2026-12-0${n}T00:00:00Z`,
      })),
    );

    const html = await renderList();
    const intro = renderToStaticMarkup(HomeServerIntro());

    expect(intro).toContain('클로드 코드 1:1 챌린지');
    expect(html).toContain('href="/insights/post-4"');
    expect(html).not.toContain('href="/insights/post-1"');
    expect(intro).not.toMatch(/평생교육사|국비|1000명|억/);
  });

  it('seo-0018 P2: 글을 기다리는 자리는 목록과 같은 줄 수·줄 높이다', () => {
    const intro = renderToStaticMarkup(HomeServerIntro());

    expect(intro.match(/<li class="flex h-750 items-center">/g)).toHaveLength(
      3,
    );
  });

  it('seo-0018 P2: 글 조회가 실패해도 소개는 나간다', async () => {
    api.map.mockRejectedValue(new Error('down'));
    api.dates.mockResolvedValue([]);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    expect(await renderList()).toBe('');
    expect(renderToStaticMarkup(HomeServerIntro())).toContain(
      'home-intro-title',
    );
  });
});
