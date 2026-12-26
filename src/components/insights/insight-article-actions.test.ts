import { describe, expect, it } from 'vitest';
import {
  resolvePersonalArticleInteraction,
  resolvePublicSocialProofSnapshot,
} from '@/components/insights/insight-article-actions';
import type { InsightMap } from '@/types/insight-worldmap';

const insightMap: InsightMap = {
  islands: [
    {
      articles: [
        {
          accessLevel: 'FREE',
          coverUrl: null,
          description: '첫 글',
          documentId: 'dep-doc-1',
          level: 'BEGINNER',
          required: true,
          slug: 'dep-article-1',
          socialProof: {
            explorerCount: 12,
            helpfulByMe: false,
            helpfulCount: 4,
            viewCount: 20,
          },
          state: 'READ',
          title: '배포의 경계',
          unlockCost: 0,
        },
        {
          accessLevel: 'UNLOCKED',
          coverUrl: null,
          description: '둘째 글',
          documentId: 'dep-doc-2',
          level: 'INTERMEDIATE',
          required: true,
          slug: 'dep-article-2',
          socialProof: {
            explorerCount: 8,
            helpfulByMe: false,
            helpfulCount: 2,
            viewCount: 15,
          },
          state: 'NEXT',
          title: '빌드 산출물의 자리',
          unlockCost: 1,
        },
      ],
      bridgeRoomId: 8,
      bridgeRoomName: '배포·운영 공부방',
      explorerCount: 12,
      islandId: 1,
      name: '배포·운영',
      progress: {
        conquered: false,
        conqueredAt: null,
        read: 1,
        total: 2,
      },
      slug: 'dep',
    },
  ],
  readingBudget: { balance: 5, dailyCap: 5 },
};

describe('public counter snapshot and auth-bound interaction boundary', () => {
  const article = insightMap.islands[0].articles[0];

  it('캐시 초기화 후에도 documentId가 같은 공개 counter만 유지한다', () => {
    const snapshot = resolvePublicSocialProofSnapshot({
      article,
      documentId: article.documentId,
    });
    const afterCacheClear = resolvePublicSocialProofSnapshot({
      article: undefined,
      documentId: article.documentId,
      previous: snapshot,
    });

    expect(afterCacheClear).toEqual({
      documentId: 'dep-doc-1',
      explorerCount: 12,
      helpfulCount: 4,
      viewCount: 20,
    });
    expect(afterCacheClear).not.toHaveProperty('helpfulByMe');
    expect(afterCacheClear).not.toHaveProperty('state');
    expect(afterCacheClear).not.toHaveProperty('accessLevel');
  });

  it('인증 identity나 cache가 사라지면 이전 READ·helpfulByMe를 변이나 mutation에 사용하지 않는다', () => {
    expect(resolvePersonalArticleInteraction(article)).toEqual({
      helpfulByMe: false,
      state: 'READ',
    });
    expect(resolvePersonalArticleInteraction(undefined)).toBeNull();
  });

  it('다른 documentId의 공개 counter도 재사용하지 않는다', () => {
    const previous = resolvePublicSocialProofSnapshot({
      article,
      documentId: article.documentId,
    });

    expect(
      resolvePublicSocialProofSnapshot({
        article: undefined,
        documentId: 'dep-doc-2',
        previous,
      }),
    ).toBeUndefined();
  });
});
