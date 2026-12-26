import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import {
  findInsightCategory,
  type InsightArticleContext,
  type InsightEntry,
  insightCategoryPath,
} from '@/components/insights/insight-categories';
import { InsightCategoryIcon } from '@/components/insights/insight-category-icon';

function ContinuationCard({
  article,
  label,
  testId,
}: {
  article: Pick<InsightEntry, 'slug' | 'title' | 'category'>;
  label: string;
  testId: string;
}) {
  return (
    <Link
      data-testid={testId}
      href={`/insights/${encodeURIComponent(article.slug)}`}
      className="block min-h-700 rounded-150 border border-border-default bg-background-default px-200 py-150 active:bg-fill-neutral-default-default"
    >
      <span className="font-designer-13b flex items-center gap-50 text-text-subtle">
        <InsightCategoryIcon slug={article.category} />
        {label}
      </span>
      <span className="font-designer-16b mt-25 line-clamp-2 break-keep text-text-strong">
        {article.title}
      </span>
    </Link>
  );
}

/** 글 끝: 같은 갈래 다음 글, 갈래 목록, 다른 갈래 최신 글. */
export function InsightContinuation({
  context,
}: {
  context: InsightArticleContext;
}) {
  const { category, next, others, sameCount } = context;
  const label = findInsightCategory(category)?.label;
  return (
    <div
      className="mt-250 border-t border-border-subtle pt-250"
      data-testid="insight-continuation"
    >
      <h2 className="font-designer-18b text-text-strong">
        이어서 어디로 갈까요
      </h2>
      <div className="mt-150 grid gap-100 lg:grid-cols-2">
        {next && (
          <ContinuationCard
            article={next}
            label={`다음 ${label}`}
            testId="insight-continuation-next"
          />
        )}
        <Link
          data-testid="insight-continuation-category"
          href={insightCategoryPath(category)}
          className="font-designer-15b flex min-h-600 items-center justify-between gap-100 rounded-150 border border-border-default bg-background-default px-175 text-text-strong active:bg-fill-neutral-default-default"
        >
          <span className="flex items-center gap-75">
            <InsightCategoryIcon slug={category} />
            {/* 목록을 못 읽었거나 늦으면 건수가 0이다. 그때는 수를 적지 않는다. */}
            {label} 글 모두 보기{sameCount > 0 && ` (${sameCount})`}
          </span>
          <ChevronRight className="size-200" aria-hidden="true" />
        </Link>
      </div>
      {others.length > 0 && (
        <div className="mt-200">
          <h3 className="font-designer-13b mb-100 text-text-subtle">
            다른 갈래
          </h3>
          <div className="grid gap-100 lg:grid-cols-2">
            {others.map((article) => (
              <ContinuationCard
                key={article.slug}
                article={article}
                label={`${findInsightCategory(article.category)?.label} 최근 글`}
                testId="insight-continuation-other"
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
