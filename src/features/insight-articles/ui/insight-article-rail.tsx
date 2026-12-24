import Link from 'next/link';
import type { InsightArticleSummary } from '@/features/insight-articles/model/article-list';

export function InsightArticleRail({
  articles,
}: {
  articles: InsightArticleSummary[];
}) {
  if (articles.length === 0) return null;

  return (
    <section
      className="rounded-200 border border-gray-200 bg-white p-200"
      data-testid="home-insight-rail"
    >
      <div className="flex items-center justify-between gap-100">
        <h2 className="font-designer-15b text-text-strong max-lg:font-designer-20b">
          인사이트
        </h2>
        <Link
          href="/insights"
          className="font-designer-13m inline-flex min-h-550 items-center text-text-subtle hover:text-text-default"
        >
          모두 보기
        </Link>
      </div>
      {articles.slice(0, 3).map((article) => (
        <Link
          key={article.documentId}
          href={`/insights/${encodeURIComponent(article.slug)}`}
          className="flex min-h-550 flex-col justify-center border-t border-gray-100 py-125"
        >
          <b className="font-designer-13b line-clamp-2 text-text-strong max-lg:font-designer-16b">
            {article.title}
          </b>
          <span className="font-designer-12m mt-25 text-text-subtle">
            {article.topic}
          </span>
        </Link>
      ))}
    </section>
  );
}
