import 'server-only';

import { cache } from 'react';
import {
  getInsightMapForSeo,
  getInsightSitemapResourcesInServer,
} from '@/api/endpoints/seo/insight-seo.server';
import {
  getInsightArticleMeta,
  type InsightArticleMeta,
} from '@/api/product/article-access';
import { listInsightArticles } from '@/components/insights/article-list';
import {
  type InsightEntry,
  resolveInsightCategory,
  sortByPublished,
} from '@/components/insights/insight-categories';

/** 글 상세의 곁가지 조회가 기다리는 한도. 넘으면 곁가지 없이 본문을 낸다. */
const DETAIL_TIMEOUT_MS = 2500;

export const withDetailTimeout = <T>(task: Promise<T>, fallback: T) => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return Promise.race([
    task,
    new Promise<T>((resolve) => {
      timer = setTimeout(() => resolve(fallback), DETAIL_TIMEOUT_MS);
    }),
  ]).finally(() => clearTimeout(timer));
};

const toEntries = (
  islands: Awaited<ReturnType<typeof getInsightMapForSeo>>,
  dates: Parameters<typeof listInsightArticles>[1],
  meta: Map<string, InsightArticleMeta>,
): InsightEntry[] =>
  sortByPublished(
    listInsightArticles(islands, dates).map((article) => {
      const found = meta.get(article.slug);
      return {
        ...article,
        category: resolveInsightCategory(found?.categorySlug).slug,
        publishedAt: found?.publishedAt ?? article.updatedAt,
        source: found?.source,
      };
    }),
  );

/**
 * 인사이트에 보이는 글 전부에 갈래·발행일을 붙인다.
 * 기본은 CMS 조회가 실패하면 던진다. 갈래를 모르는 채 '빈 갈래'로 색인을 끄면
 * 안 되기 때문이다. 전체 목록만 `tolerateCmsFailure` 로 글을 계속 보여 준다.
 */
export const loadInsightEntries = cache(
  async (tolerateCmsFailure = false): Promise<InsightEntry[]> => {
    const [islands, dates, meta] = await Promise.all([
      getInsightMapForSeo(),
      // 날짜 목록이 실패해도 글 목록은 보인다.
      getInsightSitemapResourcesInServer({ types: 'ARTICLE' }).catch(() => []),
      getInsightArticleMeta().catch((error: unknown) => {
        if (!tolerateCmsFailure) throw error;
        console.error('[insights] 갈래 조회 실패, 전부 기록으로 표시', error);
        return new Map<string, InsightArticleMeta>();
      }),
    ]);
    return toEntries(islands, dates, meta);
  },
);

/**
 * 글 끝 이어 읽기용 목록. 수정일이 필요 없어 사이트맵을 부르지 않는다.
 * 실패하거나 늦으면 빈 목록이다.
 */
export const loadContinuationEntries = () =>
  withDetailTimeout(
    Promise.all([getInsightMapForSeo(), getInsightArticleMeta()])
      .then(([islands, meta]) => toEntries(islands, [], meta))
      .catch((error: unknown) => {
        console.error('[insights] 이어 읽기 조회 실패', error);
        return [];
      }),
    [],
  );
