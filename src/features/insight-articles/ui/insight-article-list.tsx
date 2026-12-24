import Link from 'next/link';
import type { InsightArticleSummary } from '@/features/insight-articles/model/article-list';

const KST_DATE = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul',
  year: 'numeric',
  month: 'long',
  day: 'numeric',
});

export function InsightArticleList({
  articles,
}: {
  articles: InsightArticleSummary[];
}) {
  if (articles.length === 0) {
    return (
      <p className="font-designer-16r text-text-subtle">
        아직 올라온 글이 없어요.
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-200">
      {articles.map((article) => (
        <li key={article.documentId}>
          <Link
            href={`/insights/${encodeURIComponent(article.slug)}`}
            className="block rounded-200 border border-home-card-line bg-background-default px-225 py-225 hover:border-border-default"
            data-testid="insight-article-item"
          >
            <p className="font-designer-13m text-text-subtle">
              {article.topic}
              {article.updatedAt &&
                ` · ${KST_DATE.format(new Date(article.updatedAt))}`}
            </p>
            <h2 className="font-designer-18b mt-75 break-keep text-text-strong">
              {article.title}
            </h2>
            {article.summary && (
              <p className="font-designer-14r mt-75 line-clamp-3 break-keep text-text-subtle">
                {article.summary}
              </p>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}
