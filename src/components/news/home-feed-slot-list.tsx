import Link from 'next/link';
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
  // 홈에서 전체 소식 목록으로 가는 입구. 마지막 소식 카드 바로 아래 한 줄.
  const lastNewsKey = slots.findLast((slot) => slot.kind === 'news')?.key;

  return slots.map((slot) => (
    <Fragment key={slot.key}>
      {slot.kind === 'item' && renderItem(slot.item, slot.itemIndex)}
      {slot.kind === 'freshPosts' && renderFreshPosts()}
      {slot.kind === 'ad' && renderAd?.()}
      {slot.kind === 'news' && renderNews(slot.news)}
      {slot.key === lastNewsKey && (
        <Link
          href="/news"
          className="font-designer-14b flex min-h-550 items-center justify-center text-text-subtle hover:text-text-default"
          data-testid="home-news-more"
        >
          소식 더 보기
        </Link>
      )}
      {slot.kind === 'newsStatus' && renderNewsStatus(slot.status)}
    </Fragment>
  ));
}
