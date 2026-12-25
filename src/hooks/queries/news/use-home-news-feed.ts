import { useMemo } from 'react';
import {
  composeHomeFeedSlots,
  type HomeNewsSlotState,
} from '@/components/news/compose-home-feed-slots';
import { listHomeNews } from '@/components/news/list-home-news';
import { useHomeNewsQuery } from '@/hooks/queries/news/use-home-news-query';
import type { HomeDiscoveryFeed } from '@/types/retention/contracts';

export function useHomeNewsFeed(
  items: HomeDiscoveryFeed['items'],
  searchQuery?: string,
) {
  const query = useHomeNewsQuery(!searchQuery);
  const result = query.data;
  const content = result?.available ? result.content : undefined;
  const state: HomeNewsSlotState = searchQuery
    ? 'hidden'
    : query.isPending
      ? 'loading'
      : query.isError && !result // 30초 갱신이 한 번 실패해도 보이던 소식은 둔다
        ? 'error'
        : !result?.available || !content?.enabled
          ? 'hidden'
          : content.bundles.length === 0
            ? 'empty'
            : 'ready';

  return useMemo(
    () => ({
      slots: composeHomeFeedSlots({
        items,
        newsState: state,
        news: listHomeNews(content),
      }),
      retry: query.refetch,
    }),
    [content, items, query.refetch, state],
  );
}
