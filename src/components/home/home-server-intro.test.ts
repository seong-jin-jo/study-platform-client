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
// 목록 3개 자르기를 보려면 직접 쓴 글이 4개 필요해 허용 목록만 바꿔 끼운다.
vi.mock('@/components/insights/field-record-slugs', () => ({
  FIELD_RECORD_SLUGS: ['post-1', 'post-2', 'post-3', 'post-4'],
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
        // 5번은 허용 목록에 없는 개념글이며 수정일이 가장 새롭다.
        articles: [1, 2, 3, 4, 5].map((n) => ({
          documentId: `d${n}`,
          slug: `post-${n}`,
          title: `글 ${n}`,
          description: '',
          coverUrl: null,
        })),
      },
    ]);
    api.dates.mockResolvedValue(
      [1, 2, 3, 4, 5].map((n) => ({
        resourceKey: `d${n}`,
        updatedAt: `2026-12-0${n}T00:00:00Z`,
      })),
    );

    const html = await renderList();
    const intro = renderToStaticMarkup(HomeServerIntro());

    expect(intro).toContain('클로드 코드 1:1 챌린지');
    expect(html).toContain('href="/insights/post-4"');
    expect(html).not.toContain('href="/insights/post-1"');
    expect(html).not.toContain('href="/insights/post-5"');
    expect(intro).not.toMatch(/평생교육사|국비|1000명|억/);
  });

  it('seo-0018 P2: 글을 기다리는 자리는 목록과 같은 줄 수·줄 높이다', () => {
    // 소개를 그리면 안쪽 글 목록도 조회를 부르므로 빈 응답을 준다.
    api.map.mockResolvedValue([]);
    api.dates.mockResolvedValue([]);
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
