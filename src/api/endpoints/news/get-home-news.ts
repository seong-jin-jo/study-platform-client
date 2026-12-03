import { isAxiosError } from 'axios';
import { axiosInstance } from '@/api/client/axios';
import type { HomeNewsContent, HomeNewsResult } from '@/types/news/home-news';
import type { BaseResponse } from '@/types/retention/contracts';

const ENDPOINT_UNAVAILABLE_STATUSES = new Set([404, 405, 501]);

export async function getHomeNews(): Promise<HomeNewsResult> {
  try {
    const { data } =
      await axiosInstance.get<BaseResponse<HomeNewsContent>>('home/news');

    return { available: true, content: data.content };
  } catch (error: unknown) {
    if (
      isAxiosError(error) &&
      error.response?.status !== undefined &&
      ENDPOINT_UNAVAILABLE_STATUSES.has(error.response.status)
    ) {
      return { available: false };
    }

    throw error;
  }
}
