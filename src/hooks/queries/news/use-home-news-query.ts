import { useQuery } from '@tanstack/react-query';
import { getHomeNews } from '@/api/endpoints/news/get-home-news';

export const HOME_NEWS_QUERY_KEY = ['home', 'news'] as const;

export function useHomeNewsQuery(enabled = true) {
  return useQuery({
    queryKey: HOME_NEWS_QUERY_KEY,
    queryFn: getHomeNews,
    enabled,
    staleTime: 0,
    refetchInterval: 30_000,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
    retry: 1,
  });
}
