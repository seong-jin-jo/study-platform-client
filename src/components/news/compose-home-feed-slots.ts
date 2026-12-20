import type { HomeNewsBundle } from '@/types/news/home-news';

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
  | { kind: 'news'; key: string; bundleIndex: number }
  | { kind: 'ad'; key: string };

// 첫 묶음(0번)은 피드 위에 따로 놓는다. 여기는 그다음 묶음이 들어갈 자리다.
const NEWS_COMMUNITY_BOUNDARIES = [9, 15] as const;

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

function newsBundleCount(
  newsState: HomeNewsSlotState,
  bundles: HomeNewsBundle[],
) {
  if (newsState !== 'ready') return 0;
  return Math.min(bundles.length - 1, NEWS_COMMUNITY_BOUNDARIES.length);
}

export function composeHomeFeedSlots<T extends FeedItemLike>({
  items,
  newsState,
  bundles,
}: {
  items: T[];
  newsState: HomeNewsSlotState;
  bundles: HomeNewsBundle[];
}): HomeFeedSlot<T>[] {
  const orderedItems = orderFeedItems(items);
  const slots: HomeFeedSlot<T>[] = [];
  const availableNewsBundles = newsBundleCount(newsState, bundles);
  let communityCount = 0;
  let pendingAd = false;
  let adSequence = 0;

  orderedItems.forEach((item, itemIndex) => {
    slots.push({ kind: 'item', key: `item:${item.id}`, item, itemIndex });
    if (item.type === 'COMMUNITY_POST') communityCount += 1;

    if (itemIndex === 2) {
      slots.push({ kind: 'freshPosts', key: 'fresh-posts' });
    }

    const bundleIndex = NEWS_COMMUNITY_BOUNDARIES.indexOf(
      communityCount as (typeof NEWS_COMMUNITY_BOUNDARIES)[number],
    );
    const shouldInsertNews =
      item.type === 'COMMUNITY_POST' &&
      bundleIndex >= 0 &&
      bundleIndex < availableNewsBundles;

    if (shouldInsertNews) {
      slots.push({
        kind: 'news',
        key: `news:${bundleIndex + 1}`,
        bundleIndex: bundleIndex + 1,
      });
    }

    const adDue = (itemIndex + 1) % 5 === 0;
    pendingAd ||= adDue;

    const previousSlot = slots.at(-2);
    const nextItem = orderedItems[itemIndex + 1];
    const nextBundleIndex = NEWS_COMMUNITY_BOUNDARIES.indexOf(
      (communityCount + 1) as (typeof NEWS_COMMUNITY_BOUNDARIES)[number],
    );
    const newsFollowsNextItem =
      nextItem?.type === 'COMMUNITY_POST' &&
      nextBundleIndex >= 0 &&
      nextBundleIndex < availableNewsBundles;

    if (
      pendingAd &&
      !shouldInsertNews &&
      previousSlot?.kind !== 'news' &&
      !newsFollowsNextItem
    ) {
      slots.push({ kind: 'ad', key: `ad:${adSequence}` });
      adSequence += 1;
      pendingAd = false;
    }
  });

  return slots;
}
