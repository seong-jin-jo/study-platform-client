import { Fragment, type ReactNode } from 'react';
import type { HomeFeedSlot } from '@/components/news/compose-home-feed-slots';

interface FeedItemLike {
  id: string;
  type: string;
}

export function HomeFeedSlotList<T extends FeedItemLike>({
  slots,
  renderItem,
  renderFreshPosts,
  renderAd,
  renderNews,
}: {
  slots: HomeFeedSlot<T>[];
  renderItem: (item: T, index: number) => ReactNode;
  renderFreshPosts: () => ReactNode;
  renderAd?: () => ReactNode;
  renderNews: (bundleIndex: number, slotKey: string) => ReactNode;
}) {
  return slots.map((slot) => (
    <Fragment key={slot.key}>
      {slot.kind === 'item' && renderItem(slot.item, slot.itemIndex)}
      {slot.kind === 'freshPosts' && renderFreshPosts()}
      {slot.kind === 'ad' && renderAd?.()}
      {slot.kind === 'news' && renderNews(slot.bundleIndex, slot.key)}
    </Fragment>
  ));
}
