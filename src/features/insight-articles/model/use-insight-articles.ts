import { useQuery } from '@tanstack/react-query';
import { axiosInstance } from '@/api/client/axios';
import { getInsightMap } from '@/api/endpoints/insights/insight-worldmap-api';
import { listInsightArticles } from '@/features/insight-articles/model/article-list';

/** 글 날짜는 지도 응답에 없어 사이트맵 목록에서 읽는다. 못 읽으면 날짜 없이 보인다. */
async function getArticleDates() {
  try {
    const { data } = await axiosInstance.get<{
      data?: { items?: { resourceKey: string; updatedAt: string }[] };
    }>('insight/sitemap-resources', {
      params: { types: 'ARTICLE', size: 1000 },
    });
    return data.data?.items ?? [];
  } catch {
    return [];
  }
}

export function useInsightArticles() {
  const query = useQuery({
    queryKey: ['insight', 'owner-articles'],
    queryFn: async () => {
      const [map, dates] = await Promise.all([
        getInsightMap(),
        getArticleDates(),
      ]);
      return listInsightArticles(map?.islands ?? [], dates);
    },
    staleTime: 5 * 60_000,
    retry: 1,
  });

  return { articles: query.data ?? [], isLoading: query.isLoading };
}
