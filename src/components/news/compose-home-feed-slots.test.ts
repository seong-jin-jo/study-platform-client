import { describe, expect, it } from 'vitest';
import {
  composeHomeFeedSlots,
  type HomeFeedSlot,
} from '@/components/news/compose-home-feed-slots';
import type { HomeNewsItem } from '@/types/news/home-news';

interface Item {
  id: string;
  type: 'COMMUNITY_POST' | 'INSIGHT_ARTICLE';
}

const posts = (count: number): Item[] =>
  Array.from({ length: count }, (_, index) => ({
    id: `post:${index + 1}`,
    type: 'COMMUNITY_POST',
  }));

const news = (count: number): HomeNewsItem[] =>
  Array.from({ length: count }, (_, index) => ({
    newsId: index + 1,
    title: `소식 ${index + 1}`,
    summary: '요약',
    domain: 'example.com',
    originalUrl: 'https://example.com',
    sourceLabel: '예시',
    sourceType: 'OPS_PICK',
    publishedAt: '2026-11-26T10:00:00+09:00',
    helpfulCount: 0,
    commentCount: 0,
    myHelpful: false,
  }));

const kinds = (slots: HomeFeedSlot<Item>[]) => slots.map((slot) => slot.kind);

describe('composeHomeFeedSlots', () => {
  it('TC-WEB-01 정상: 커뮤니티 글 2개마다 소식 1건을 순서대로 끼운다', () => {
    const slots = composeHomeFeedSlots({
      items: posts(6),
      newsState: 'ready',
      news: news(10),
    });
    let count = 0;
    const at: string[] = [];
    for (const slot of slots) {
      if (slot.kind === 'item') count += 1;
      if (slot.kind === 'news') at.push(`${count}:${slot.news.newsId}`);
    }
    // 남은 소식 7건은 끝에 몰지 않는다.
    expect(at).toEqual(['2:1', '4:2', '6:3']);
  });

  it('TC-WEB-02 거절: 빈 목록·숨김이면 피드에 소식이 없다', () => {
    for (const newsState of ['empty', 'hidden'] as const) {
      const slots = composeHomeFeedSlots({
        items: posts(8),
        newsState,
        news: news(3),
      });
      expect(kinds(slots)).not.toContain('news');
      expect(kinds(slots)).not.toContain('newsStatus');
    }
  });

  it('TC-WEB-03 경계: 불러오는 중·실패 표시는 첫 소식 자리에 한 번만 둔다', () => {
    for (const newsState of ['loading', 'error'] as const) {
      const slots = composeHomeFeedSlots({
        items: posts(10),
        newsState,
        news: [],
      });
      expect(kinds(slots).filter((k) => k === 'newsStatus')).toHaveLength(1);
      expect(kinds(slots).indexOf('newsStatus')).toBe(2);
    }
  });

  it('TC-WEB-04 경계: 광고는 소식 카드 바로 앞뒤에 오지 않고 계속 나온다', () => {
    const slots = composeHomeFeedSlots({
      items: posts(20),
      newsState: 'ready',
      news: news(10),
    });
    const list = kinds(slots);
    expect(list.filter((k) => k === 'ad').length).toBeGreaterThanOrEqual(3);
    list.forEach((kind, index) => {
      if (kind !== 'ad') return;
      expect(list[index - 1]).not.toBe('news');
      expect(list[index + 1]).not.toBe('news');
    });
  });

  it('TC-WEB-05 경계: 글이 하나뿐이어도 소식 한 건은 보인다', () => {
    const slots = composeHomeFeedSlots({
      items: posts(1),
      newsState: 'ready',
      news: news(3),
    });
    expect(kinds(slots)).toEqual(['item', 'news']);
  });

  it('TC-WEB-07 회귀: 첫 인사이트를 기존대로 세 번째 항목으로 당긴다', () => {
    const items: Item[] = [
      ...posts(4),
      { id: 'insight:1', type: 'INSIGHT_ARTICLE' },
    ];
    const slots = composeHomeFeedSlots({
      items,
      newsState: 'hidden',
      news: [],
    });
    const rendered = slots.flatMap((slot) =>
      slot.kind === 'item' ? [slot.item.id] : [],
    );
    expect(rendered).toEqual([
      'post:1',
      'post:2',
      'insight:1',
      'post:3',
      'post:4',
    ]);
  });
});
