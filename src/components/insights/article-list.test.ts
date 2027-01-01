import { describe, expect, it } from 'vitest';
import {
  keepListedInsights,
  listInsightArticles,
} from '@/components/insights/article-list';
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
  // 개념글 api-key 는 OCEAN 밖 개척지에 있다(2027-01-01 운영 실측).
  const islands = [
    island(1, 'NEW', 'api-key'),
    island(2, 'OCEAN', 'concept'),
    island(10, 'NEW', 'ai-agent-harness-17-weeks'),
    island(11, 'NEW', 'onprem-server-memory-outage-postmortem'),
    island(12, 'NEW', 'claude-code-vs-codex-comparison'),
  ];
  const dates = [
    {
      resourceKey: 'doc-ai-agent-harness-17-weeks',
      updatedAt: '2026-11-16T00:00:00+09:00',
    },
    {
      resourceKey: 'doc-onprem-server-memory-outage-postmortem',
      updatedAt: '2026-12-24T00:00:00+09:00',
    },
    {
      resourceKey: 'doc-claude-code-vs-codex-comparison',
      updatedAt: '2026-12-01T00:00:00+09:00',
    },
  ];

  it('0024-1 직접 쓴 글 3개만 최신순으로 주고 개념글 api-key 는 뺀다', () => {
    const slugs = listInsightArticles(islands, dates).map((a) => a.slug);

    expect(slugs).toEqual([
      'onprem-server-memory-outage-postmortem',
      'claude-code-vs-codex-comparison',
      'ai-agent-harness-17-weeks',
    ]);
    expect(slugs).not.toContain('api-key');
  });

  it('0024-2 추천 목록에서 화면에 없는 인사이트만 빼고 커뮤니티 글은 둔다', () => {
    const kept = keepListedInsights(
      [
        { type: 'COMMUNITY_POST' },
        { type: 'INSIGHT_ARTICLE', documentId: 'doc-api-key' },
        {
          type: 'INSIGHT_ARTICLE',
          documentId: 'doc-claude-code-vs-codex-comparison',
        },
      ],
      listInsightArticles(islands, dates),
    );
    expect(kept.map((item) => item.documentId)).toEqual([
      undefined,
      'doc-claude-code-vs-codex-comparison',
    ]);
  });
});
