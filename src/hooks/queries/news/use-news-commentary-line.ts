import { useQuery } from '@tanstack/react-query';
import { axiosInstance } from '@/api/client/axios';
import type { BaseResponse } from '@/types/retention/contracts';

/** 해설 첫 문단. 홈 소식 목록 응답에는 해설이 없어 상세 응답에서 읽는다. */
export const firstCommentaryLine = (commentary?: string | null) =>
  commentary?.trim().split(/\n+/)[0]?.trim() || undefined;

export function useNewsCommentaryLine(newsId: number, enabled: boolean) {
  const { data } = useQuery({
    queryKey: ['news', 'commentary-line', newsId],
    queryFn: async () => {
      const response = await axiosInstance.get<
        BaseResponse<{ commentary?: string | null }>
      >(`news/${newsId}`);
      return firstCommentaryLine(response.data.content.commentary) ?? null;
    },
    enabled,
    staleTime: 10 * 60_000,
    retry: false,
  });
  return data ?? undefined;
}
