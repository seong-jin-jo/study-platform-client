import { useQuery } from '@tanstack/react-query';
import { getInsightArticleDates } from '@/api/endpoints/insights/insight-article-dates';
import { getInsightMap } from '@/api/endpoints/insights/insight-worldmap-api';
import { listInsightArticles } from '@/components/insights/article-list';

export function useInsightArticles() {
  const query = useQuery({
    queryKey: ['insight', 'owner-articles'],
    queryFn: async () => {
      const [map, dates] = await Promise.all([
        getInsightMap(),
        getInsightArticleDates(),
      ]);
      return listInsightArticles(map?.islands ?? [], dates);
    },
    staleTime: 5 * 60_000,
    retry: 1,
  });

  return { articles: query.data ?? [], isLoaded: query.isSuccess };
}
