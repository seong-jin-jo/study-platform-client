import { describe, expect, it } from 'vitest';
import {
  composeHomeFeedSlots,
  type HomeFeedSlot,
} from '@/components/news/compose-home-feed-slots';
import type { HomeNewsBundle } from '@/types/news/home-news';

interface Item {
  id: string;
  type: 'COMMUNITY_POST' | 'INSIGHT_ARTICLE';
}

const posts = (count: number): Item[] =>
  Array.from({ length: count }, (_, index) => ({
    id: `post:${index + 1}`,
    type: 'COMMUNITY_POST',
  }));

const bundles = (count: number): HomeNewsBundle[] =>
  Array.from({ length: count }, (_, bundleIndex) => ({
    bundleIndex,
    featuredNewsId: null,
    featuredHeading: null,
    items: [
      {
        newsId: bundleIndex + 1,
        title: `소식 ${bundleIndex + 1}`,
        summary: '요약',
        domain: 'example.com',
        originalUrl: 'https://example.com',
        sourceLabel: '예시',
        sourceType: 'OPS_PICK',
        publishedAt: '2026-11-26T10:00:00+09:00',
        helpfulCount: 0,
        commentCount: 0,
        myHelpful: false,
      },
    ],
  }));

const kinds = (slots: HomeFeedSlot<Item>[]) =>
  slots.map((slot) =>
    slot.kind === 'news' ? `news:${slot.bundleIndex}` : slot.kind,
  );

describe('composeHomeFeedSlots', () => {
  it('TC-WEB-01 정상: 3·9·15번째 커뮤니티 글 뒤에 소식 묶음을 둔다', () => {
    const slots = composeHomeFeedSlots({
      items: posts(15),
      newsState: 'ready',
      bundles: bundles(3),
    });

    const communityCountsAtNews: number[] = [];
    let communityCount = 0;
    for (const slot of slots) {
      if (slot.kind === 'item' && slot.item.type === 'COMMUNITY_POST') {
        communityCount += 1;
      }
      if (slot.kind === 'news') communityCountsAtNews.push(communityCount);
    }

    expect(communityCountsAtNews).toEqual([3, 9, 15]);
  });

  it('TC-WEB-02 경계: 3번째 글에서는 FreshPosts 다음에 소식을 둔다', () => {
    const slots = composeHomeFeedSlots({
      items: posts(3),
      newsState: 'ready',
      bundles: bundles(1),
    });

    expect(kinds(slots).slice(-3)).toEqual(['item', 'freshPosts', 'news:0']);
  });

  it('TC-WEB-03 거절: 글이 3개 미만이거나 기능이 숨김이면 소식 상태 칸도 만들지 않는다', () => {
    const tooShort = composeHomeFeedSlots({
      items: posts(2),
      newsState: 'loading',
      bundles: [],
    });
    const hidden = composeHomeFeedSlots({
      items: posts(6),
      newsState: 'hidden',
      bundles: bundles(1),
    });

    expect(tooShort.some((slot) => slot.kind === 'news')).toBe(false);
    expect(hidden.some((slot) => slot.kind === 'news')).toBe(false);
  });

  it('TC-WEB-04 경계: 소식 바로 다음 글 경계의 광고를 한 글 뒤로 미룬다', () => {
    const slots = composeHomeFeedSlots({
      items: posts(12),
      newsState: 'ready',
      bundles: bundles(2),
    });
    const secondNewsIndex = slots.findIndex(
      (slot) => slot.kind === 'news' && slot.bundleIndex === 1,
    );
    const adsAfterSecondNews = slots
      .slice(secondNewsIndex + 1)
      .findIndex((slot) => slot.kind === 'ad');

    expect(slots[secondNewsIndex + 1]?.kind).toBe('item');
    expect(adsAfterSecondNews).toBeGreaterThan(1);
  });

  it('TC-WEB-05 경계: 5번째 항목이 인사이트이고 소식이 숨김이면 추천을 바로 둔다', () => {
    const items: Item[] = [
      ...posts(2),
      { id: 'insight:1', type: 'INSIGHT_ARTICLE' },
      { id: 'post:3', type: 'COMMUNITY_POST' },
      { id: 'insight:2', type: 'INSIGHT_ARTICLE' },
    ];
    const slots = composeHomeFeedSlots({
      items,
      newsState: 'hidden',
      bundles: [],
    });

    expect(kinds(slots).slice(-2)).toEqual(['item', 'ad']);
  });

  it('TC-WEB-06 경계: 5번째 인사이트 바로 다음에 소식이 오면 추천을 미룬다', () => {
    const items: Item[] = [
      ...posts(2),
      { id: 'insight:1', type: 'INSIGHT_ARTICLE' },
      { id: 'insight:2', type: 'INSIGHT_ARTICLE' },
      { id: 'insight:3', type: 'INSIGHT_ARTICLE' },
      { id: 'post:3', type: 'COMMUNITY_POST' },
      { id: 'post:4', type: 'COMMUNITY_POST' },
      { id: 'post:5', type: 'COMMUNITY_POST' },
    ];
    const slots = composeHomeFeedSlots({
      items,
      newsState: 'ready',
      bundles: bundles(1),
    });
    const newsIndex = slots.findIndex((slot) => slot.kind === 'news');
    const adIndex = slots.findIndex((slot) => slot.kind === 'ad');

    expect(newsIndex).toBeGreaterThan(-1);
    expect(adIndex).toBeGreaterThan(newsIndex + 2);
  });

  it('TC-WEB-07 회귀: 첫 인사이트를 기존대로 세 번째 항목으로 당긴다', () => {
    const items: Item[] = [
      ...posts(4),
      { id: 'insight:1', type: 'INSIGHT_ARTICLE' },
    ];
    const slots = composeHomeFeedSlots({
      items,
      newsState: 'hidden',
      bundles: [],
    });
    const renderedItems = slots
      .filter(
        (slot): slot is Extract<(typeof slots)[number], { kind: 'item' }> =>
          slot.kind === 'item',
      )
      .map((slot) => slot.item.id);

    expect(renderedItems).toEqual([
      'post:1',
      'post:2',
      'insight:1',
      'post:3',
      'post:4',
    ]);
  });
});
