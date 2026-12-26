'use client';

import { ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { Fragment, useState } from 'react';
import Button from '@/components/common/ui/button';
import {
  findInsightCategory,
  formatInsightDate,
  formatInsightMonth,
  type InsightEntry,
} from '@/components/insights/insight-categories';
import { InsightCategoryIcon } from '@/components/insights/insight-category-icon';

export const INSIGHT_PAGE_SIZE = 10;

export function InsightArticleCard({ article }: { article: InsightEntry }) {
  const date = formatInsightDate(article.publishedAt);
  return (
    <Link
      href={`/insights/${encodeURIComponent(article.slug)}`}
      className="block rounded-200 border border-home-card-line bg-background-default p-200 hover:border-border-default active:bg-background-alternative lg:p-300"
      data-testid="insight-article-item"
    >
      <p className="font-designer-13m flex flex-wrap items-center gap-x-75 text-text-subtle">
        <span className="font-designer-13b inline-flex items-center gap-50 text-text-strong">
          <InsightCategoryIcon slug={article.category} />
          {findInsightCategory(article.category)?.label}
        </span>
        <span aria-hidden="true">·</span>
        <span>{article.topic}</span>
        {date && (
          <>
            <span aria-hidden="true">·</span>
            <time dateTime={article.publishedAt ?? undefined}>{date}</time>
          </>
        )}
      </p>
      <h2 className="font-designer-18b lg:font-designer-20b mt-75 line-clamp-2 break-keep text-text-strong">
        {article.title}
      </h2>
      {article.summary && (
        <p className="font-designer-15r mt-75 line-clamp-2 break-keep text-text-subtle">
          {article.summary}
        </p>
      )}
      {article.source && (
        <p
          className="font-designer-13m mt-150 flex items-center gap-75 rounded-100 bg-background-alternative px-150 py-100 text-text-subtle"
          data-testid="insight-article-source"
        >
          <ExternalLink className="size-175 flex-none" aria-hidden="true" />
          <b className="font-designer-13b flex-none text-text-strong">
            원문 · {article.source.outlet}
          </b>
          <span className="truncate">{article.source.title}</span>
        </p>
      )}
    </Link>
  );
}

/**
 * 달 묶음 머리가 있는 글 목록. 검색 로봇이 모든 글 주소를 읽도록 전부 그리고,
 * 10편 뒤는 '더 보기'를 누를 때까지 가려 둔다.
 */
export function InsightArticleList({ articles }: { articles: InsightEntry[] }) {
  const [shown, setShown] = useState(INSIGHT_PAGE_SIZE);
  return (
    <>
      <ul className="flex flex-col gap-200">
        {articles.map((article, index) => {
          const month = formatInsightMonth(article.publishedAt);
          const showMonth =
            month &&
            month !== formatInsightMonth(articles[index - 1]?.publishedAt);
          const hidden = index >= shown ? 'hidden' : undefined;
          return (
            <Fragment key={article.documentId}>
              {showMonth && (
                <li
                  className={
                    hidden ??
                    'font-designer-14b px-25 pt-100 text-text-subtle first:pt-0'
                  }
                >
                  {month}
                </li>
              )}
              <li className={hidden}>
                <InsightArticleCard article={article} />
              </li>
            </Fragment>
          );
        })}
      </ul>
      {articles.length > shown && (
        <Button
          type="button"
          color="outlined"
          size="large"
          className="mt-200 min-h-600 w-full"
          onClick={() => setShown((count) => count + INSIGHT_PAGE_SIZE)}
        >
          더 보기
        </Button>
      )}
    </>
  );
}
