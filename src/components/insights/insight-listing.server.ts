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
    return sortByPublished(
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
  },
);
