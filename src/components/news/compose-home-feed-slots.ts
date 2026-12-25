import type { HomeNewsItem } from '@/types/news/home-news';

export type HomeNewsSlotState =
  | 'hidden'
  | 'loading'
  | 'error'
  | 'empty'
  | 'ready';

interface FeedItemLike {
  id: string;
  type: string;
}

export type HomeFeedSlot<T extends FeedItemLike> =
  | { kind: 'item'; key: string; item: T; itemIndex: number }
  | { kind: 'freshPosts'; key: string }
  | { kind: 'news'; key: string; news: HomeNewsItem }
  | { kind: 'newsStatus'; key: string; status: 'loading' | 'error' }
  | { kind: 'ad'; key: string };

/**
 * 커뮤니티 글 2개마다 소식 1건. 글과 소식을 시간순으로 섞으면 매일 들어오는 소식이
 * 위를 다 차지해 사람 글이 밀리고, 1개마다 넣으면 소식에 닿지 않는 광고 자리가 없다.
 */
export const COMMUNITY_POSTS_PER_NEWS = 2;

function orderFeedItems<T extends FeedItemLike>(items: T[]) {
  const orderedItems = [...items];
  const firstInsightIndex = orderedItems.findIndex(
    (item) => item.type === 'INSIGHT_ARTICLE',
  );

  if (firstInsightIndex > 2) {
    const [firstInsight] = orderedItems.splice(firstInsightIndex, 1);
    if (firstInsight) orderedItems.splice(2, 0, firstInsight);
  }

  return orderedItems;
}

export function composeHomeFeedSlots<T extends FeedItemLike>({
  items,
  newsState,
  news,
}: {
  items: T[];
  newsState: HomeNewsSlotState;
  news: HomeNewsItem[];
}): HomeFeedSlot<T>[] {
  const orderedItems = orderFeedItems(items);
  const slots: HomeFeedSlot<T>[] = [];
  const status =
    newsState === 'loading' || newsState === 'error' ? newsState : undefined;
  const queue = newsState === 'ready' ? [...news] : [];
  let communityCount = 0;
  let pendingAd = false;
  let adSequence = 0;
  let statusPlaced = false;

  const placeNews = () => {
    if (status && !statusPlaced) {
      slots.push({ kind: 'newsStatus', key: 'news-status', status });
      statusPlaced = true;
      return true;
    }
    const next = queue.shift();
    if (!next) return false;
    slots.push({ kind: 'news', key: `news:${next.newsId}`, news: next });
    return true;
  };

  orderedItems.forEach((item, itemIndex) => {
    slots.push({ kind: 'item', key: `item:${item.id}`, item, itemIndex });

    if (itemIndex === 2) {
      slots.push({ kind: 'freshPosts', key: 'fresh-posts' });
    }

    let placedNews = false;
    if (item.type === 'COMMUNITY_POST') {
      communityCount += 1;
      if (communityCount % COMMUNITY_POSTS_PER_NEWS === 0) {
        placedNews = placeNews();
      }
    }

    pendingAd ||= (itemIndex + 1) % 5 === 0;

    // 광고는 외부 소식 카드 바로 옆에 두지 않는다(소식 앞에는 항상 글이 온다).
    if (pendingAd && !placedNews) {
      slots.push({ kind: 'ad', key: `ad:${adSequence}` });
      adSequence += 1;
      pendingAd = false;
    }
  });

  // 글이 모자라 차례가 오지 않아도 소식 한 건은 보인다. 남은 소식을 끝에 몰지는 않는다.
  if (communityCount < COMMUNITY_POSTS_PER_NEWS) {
    const endsWithAd = slots.at(-1)?.kind === 'ad';
    // 끝이 광고면 뒤에 붙이지 않고 첫 항목 다음에 둔다(광고와 소식을 붙이지 않는다).
    if (placeNews() && endsWithAd) {
      const placed = slots.pop();
      if (placed) slots.splice(1, 0, placed);
    }
  }

  return slots;
}
