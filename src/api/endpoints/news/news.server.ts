import 'server-only';

import { cache } from 'react';
import type { NewsDetail, NewsPage } from '@/types/news/news';

export const NEWS_PAGE_SIZE = 20;

const SITEMAP_PAGE_SIZE = 100;
const SITEMAP_MAX_PAGES = 500;
const REQUEST_TIMEOUT_MS = 10_000;
// 전체 사이트맵 색인은 소식 때문에 오래 기다리지 않는다.
const SITEMAP_TIMEOUT_MS = 5_000;

const apiBase = () => {
  const value = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, '');
  if (!value) throw new Error('NEXT_PUBLIC_API_BASE_URL is required');
  return value;
};

/**
 * 404·410 만 "없음"(undefined)이다. 그 밖의 실패는 던진다.
 * 장애를 404 로 바꾸면 검색엔진이 멀쩡한 소식 페이지를 색인에서 지운다.
 */
const publicGet = async <T>(
  path: string,
  timeoutMs = REQUEST_TIMEOUT_MS,
): Promise<T | undefined> => {
  const response = await fetch(`${apiBase()}${path}`, {
    cache: 'no-store',
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (response.status === 404 || response.status === 410) return undefined;
  if (!response.ok) {
    throw new Error(`Public news API failed: ${response.status}`);
  }
  const envelope = (await response.json()) as { content?: T };
  if (!envelope.content) {
    throw new Error('Public news API returned a malformed envelope');
  }
  return envelope.content;
};

export const getNewsDetailInServer = cache((newsId: number) =>
  publicGet<NewsDetail>(`/api/v1/news/${newsId}`),
);

/** page 는 0부터. 소식 API 가 아직 없는 백엔드면 undefined. */
export const getNewsPageInServer = cache(
  (page: number, size: number = NEWS_PAGE_SIZE) =>
    publicGet<NewsPage>(`/api/v1/news?page=${page}&size=${size}`),
);

export interface NewsSitemapResource {
  key: string;
  canonicalPath: string;
  updatedAt: string;
}

export const getNewsSitemapResourcesInServer = async (): Promise<
  NewsSitemapResource[]
> => {
  const deadline = Date.now() + SITEMAP_TIMEOUT_MS;
  const resources = new Map<string, NewsSitemapResource>();
  for (let page = 0; page < SITEMAP_MAX_PAGES; page += 1) {
    const remaining = deadline - Date.now();
    if (remaining <= 0) throw new Error('News sitemap traversal timed out');
    const content = await publicGet<NewsPage>(
      `/api/v1/news?page=${page}&size=${SITEMAP_PAGE_SIZE}`,
      remaining,
    );
    if (!content) return [];
    for (const item of content.items) {
      if (!item.indexable) continue;
      const key = String(item.newsId);
      resources.set(key, {
        key,
        canonicalPath: `/news/${key}`,
        updatedAt: item.updatedAt,
      });
    }
    if (!content.hasNext) return [...resources.values()];
  }
  throw new Error('News sitemap page guard exceeded');
};
