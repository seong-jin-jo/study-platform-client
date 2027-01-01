import { FIELD_RECORD_SLUGS } from '@/components/insights/field-record-slugs';
import type { InsightIsland } from '@/types/insight-worldmap';

export interface InsightArticleSummary {
  documentId: string;
  slug: string;
  title: string;
  summary: string;
  coverUrl: string | null;
  topic: string;
  updatedAt: string | null;
  viewCount: number;
  helpfulCount: number;
}

interface ArticleDate {
  resourceKey: string;
  updatedAt: string;
}

/**
 * 인사이트에 보이는 글 = FIELD_RECORD_SLUGS 에 적은 직접 쓴 아티클.
 * 목록에서만 거르며 글 데이터·개별 주소·사이트맵은 그대로다.
 */
export function listInsightArticles(
  islands: InsightIsland[],
  dates: ArticleDate[] = [],
): InsightArticleSummary[] {
  const updatedAt = new Map(
    dates.map((date) => [date.resourceKey, date.updatedAt]),
  );
  const time = (value: string | null) => (value ? Date.parse(value) : 0);

  return islands
    .flatMap((island) =>
      island.articles
        .filter((article) => FIELD_RECORD_SLUGS.includes(article.slug))
        .map((article) => ({
          documentId: article.documentId,
          slug: article.slug,
          title: article.title,
          summary: article.description,
          coverUrl: article.coverUrl,
          topic: island.name,
          updatedAt: updatedAt.get(article.documentId) ?? null,
          viewCount: article.socialProof?.viewCount ?? 0,
          helpfulCount: article.socialProof?.helpfulCount ?? 0,
        })),
    )
    .sort((a, b) => time(b.updatedAt) - time(a.updatedAt));
}

/** 서버 추천 목록에서 인사이트 화면에 없는 글을 뺀다. */
export function keepListedInsights<
  T extends { type: string; documentId?: string },
>(items: T[], articles: InsightArticleSummary[]): T[] {
  const listed = new Set(articles.map((article) => article.documentId));
  return items.filter(
    (item) =>
      item.type !== 'INSIGHT_ARTICLE' || listed.has(item.documentId ?? ''),
  );
}
