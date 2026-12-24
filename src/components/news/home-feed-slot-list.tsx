import { Fragment, type ReactNode } from 'react';
import type { HomeFeedSlot } from '@/components/news/compose-home-feed-slots';
import type { HomeNewsItem } from '@/types/news/home-news';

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
  renderNewsStatus,
}: {
  slots: HomeFeedSlot<T>[];
  renderItem: (item: T, index: number) => ReactNode;
  renderFreshPosts: () => ReactNode;
  renderAd?: () => ReactNode;
  renderNews: (news: HomeNewsItem) => ReactNode;
  renderNewsStatus: (status: 'loading' | 'error') => ReactNode;
}) {
  return slots.map((slot) => (
    <Fragment key={slot.key}>
      {slot.kind === 'item' && renderItem(slot.item, slot.itemIndex)}
      {slot.kind === 'freshPosts' && renderFreshPosts()}
      {slot.kind === 'ad' && renderAd?.()}
      {slot.kind === 'news' && renderNews(slot.news)}
      {slot.kind === 'newsStatus' && renderNewsStatus(slot.status)}
    </Fragment>
  ));
}
