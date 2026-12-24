import { describe, expect, it } from 'vitest';
import {
  keepListedInsights,
  listInsightArticles,
} from '@/features/insight-articles/model/article-list';
import type { InsightIsland } from '@/types/insight-worldmap';

const island = (
  islandId: number,
  presentationTier: 'OCEAN' | 'NEW',
  slug: string,
) =>
  ({
    islandId,
    name: `주제 ${islandId}`,
    presentationTier,
    articles: [
      { documentId: `doc-${slug}`, slug, title: slug, description: '요약' },
    ],
  }) as unknown as InsightIsland;

describe('listInsightArticles', () => {
  const islands = [
    island(1, 'OCEAN', 'concept'),
    island(10, 'NEW', 'older'),
    island(11, 'NEW', 'newer'),
  ];
  const dates = [
    { resourceKey: 'doc-older', updatedAt: '2026-11-16T00:00:00+09:00' },
    { resourceKey: 'doc-newer', updatedAt: '2026-12-24T00:00:00+09:00' },
  ];

  it('보물섬 개념 글(OCEAN)은 빼고 직접 쓴 글을 최신순으로 준다', () => {
    expect(listInsightArticles(islands, dates).map((a) => a.slug)).toEqual([
      'newer',
      'older',
    ]);
  });

  it('추천 목록에서 화면에 없는 인사이트만 빼고 커뮤니티 글은 둔다', () => {
    const kept = keepListedInsights(
      [
        { type: 'COMMUNITY_POST' },
        { type: 'INSIGHT_ARTICLE', documentId: 'doc-concept' },
        { type: 'INSIGHT_ARTICLE', documentId: 'doc-newer' },
      ],
      listInsightArticles(islands, dates),
    );
    expect(kept.map((item) => item.documentId)).toEqual([
      undefined,
      'doc-newer',
    ]);
  });
});
