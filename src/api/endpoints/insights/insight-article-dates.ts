import { axiosInstance } from '@/api/client/axios';

export interface InsightArticleDate {
  resourceKey: string;
  updatedAt: string;
}

/** 글 날짜는 지도 응답에 없어 사이트맵 목록에서 읽는다. 못 읽으면 날짜 없이 보인다. */
export async function getInsightArticleDates(): Promise<InsightArticleDate[]> {
  try {
    const { data } = await axiosInstance.get<{
      data?: { items?: InsightArticleDate[] };
    }>('insight/sitemap-resources', {
      params: { types: 'ARTICLE', size: 1000 },
    });
    return data.data?.items ?? [];
  } catch {
    return [];
  }
}
