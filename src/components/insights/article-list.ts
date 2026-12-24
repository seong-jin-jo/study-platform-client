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
 * 인사이트에 보이는 글 = 직접 쓴 아티클. 옛 AI 보물섬의 용어·개념 글은
 * 처음 지도를 채운 'OCEAN' 개척지에 있어 그 개척지만 뺀다(데이터는 그대로).
 * 되돌리려면 이 조건 한 줄을 지운다.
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
    .filter((island) => island.presentationTier !== 'OCEAN')
    .flatMap((island) =>
      island.articles.map((article) => ({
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
