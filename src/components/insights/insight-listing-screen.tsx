import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import AdSlot from '@/components/common/ad-slot';
import {
  InsightArticleCard,
  InsightArticleList,
} from '@/components/insights/insight-article-list';
import {
  findInsightCategory,
  type InsightCategory,
  type InsightEntry,
  insightCategoryPath,
  mostRead,
} from '@/components/insights/insight-categories';
import { InsightCategoryIcon } from '@/components/insights/insight-category-icon';
import { InsightCategoryTabs } from '@/components/insights/insight-category-tabs';

export const INSIGHT_LIST_INTRO =
  'ZERO ONE IT 를 만들고 운영하며 겪은 일과 생각, 우리 눈으로 다시 읽은 IT 소식.';

function MostReadRail({
  articles,
  title,
}: {
  articles: InsightEntry[];
  title: string;
}) {
  const top = mostRead(articles);
  return (
    <aside className="flex flex-col gap-200 lg:sticky lg:top-875">
      {top.length > 0 && (
        <section
          aria-label={title}
          className="hidden rounded-250 border border-border-subtle bg-background-alternative p-250 lg:block"
          data-testid="insight-most-read"
        >
          <h2 className="font-designer-16b mb-100 text-text-strong">{title}</h2>
          <ol>
            {top.map((article, index) => (
              <li
                key={article.documentId}
                className="border-t border-border-subtle first:border-t-0"
              >
                <Link
                  href={`/insights/${encodeURIComponent(article.slug)}`}
                  className="group grid grid-cols-[28px_1fr] gap-x-100 py-125"
                >
                  <b className="font-designer-16b text-text-brand">
                    {index + 1}
                  </b>
                  <span className="font-designer-15b line-clamp-2 break-keep text-text-strong group-hover:underline">
                    {article.title}
                  </span>
                  <small className="font-designer-13m col-start-2 text-text-subtle">
                    {findInsightCategory(article.category)?.label} ·{' '}
                    {article.topic}
                  </small>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      )}
      <AdSlot placement="insights" />
    </aside>
  );
}

function EmptyState({
  category,
  records,
}: {
  category?: InsightCategory;
  records: InsightEntry[];
}) {
  return (
    <div data-testid="insight-list-empty">
      <div className="rounded-200 border border-border-subtle bg-background-alternative px-250 py-400 text-center">
        {category && (
          <span className="inline-flex size-600 items-center justify-center rounded-150 border border-border-subtle bg-background-default text-text-subtle">
            <InsightCategoryIcon slug={category.slug} className="size-250" />
          </span>
        )}
        <h2 className="font-designer-18b mt-150 text-text-strong">
          {category
            ? `아직 ${category.label} 글이 없어요`
            : '아직 올라온 글이 없어요'}
        </h2>
        <p className="font-designer-15r mt-50 break-keep text-text-subtle">
          {records.length > 0
            ? '먼저 올라온 기록부터 읽어 보세요.'
            : '그동안 커뮤니티를 둘러보세요.'}
        </p>
        {records.length === 0 && (
          <Link
            href="/community"
            className="font-designer-16b mt-200 inline-flex min-h-600 items-center rounded-150 border border-border-default bg-background-default px-250 text-text-strong"
          >
            커뮤니티 둘러보기
          </Link>
        )}
      </div>
      {records.length > 0 && (
        <section aria-label="기록 최근 글" className="mt-350">
          <div className="mb-150 flex items-center justify-between">
            <h2 className="font-designer-20b flex items-center gap-100 text-text-strong">
              <InsightCategoryIcon slug="record" className="size-250" />
              기록 최근 글
            </h2>
            <Link
              href={insightCategoryPath('record')}
              className="font-designer-14b inline-flex min-h-550 items-center text-text-subtle"
            >
              기록 전체
              <ChevronRight className="size-200" aria-hidden="true" />
            </Link>
          </div>
          <ul className="flex flex-col gap-200">
            {records.slice(0, 2).map((article) => (
              <li key={article.documentId}>
                <InsightArticleCard article={article} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

export function ListingHeader({ category }: { category?: InsightCategory }) {
  return (
    <>
      {category && (
        <nav aria-label="현재 위치" className="-mt-150">
          <ol className="font-designer-13m flex items-center gap-25 text-text-subtle">
            <li>
              <Link
                href="/insights"
                className="inline-flex min-h-550 items-center underline underline-offset-2"
              >
                인사이트
              </Link>
            </li>
            <li aria-current="page" className="flex items-center gap-25">
              <ChevronRight className="size-175" aria-hidden="true" />
              {category.label}
            </li>
          </ol>
        </nav>
      )}
      <h1 className="font-designer-28b lg:font-designer-32b text-text-strong">
        {category ? category.label : '인사이트'}
      </h1>
      <p className="font-designer-15r mt-50 break-keep text-text-subtle">
        {category ? category.intro : INSIGHT_LIST_INTRO}
      </p>
    </>
  );
}

/** 인사이트 전체 목록과 갈래 목록이 같이 쓰는 화면. */
export function InsightListingScreen({
  category,
  entries,
}: {
  category?: InsightCategory;
  entries: InsightEntry[];
}) {
  const articles = category
    ? entries.filter((entry) => entry.category === category.slug)
    : entries;
  return (
    <main className="mx-auto w-full max-w-14100 px-200 pt-300 pb-500 lg:pt-600 lg:pb-800">
      <ListingHeader category={category} />
      {entries.length > 0 && (
        <div className="mt-250 lg:mt-300">
          <InsightCategoryTabs current={category?.slug} entries={entries} />
        </div>
      )}
      <div className="mt-200 grid items-start gap-300 lg:mt-250 lg:grid-cols-[minmax(0,740px)_340px] lg:gap-600">
        <div className="min-w-0">
          {articles.length > 0 ? (
            <InsightArticleList key={category?.slug} articles={articles} />
          ) : (
            <EmptyState
              category={category}
              records={
                category
                  ? entries.filter((entry) => entry.category === 'record')
                  : []
              }
            />
          )}
        </div>
        <MostReadRail
          articles={articles.length > 0 ? articles : entries}
          title={
            category && articles.length > 0
              ? '이 갈래에서 많이 읽은 글'
              : '많이 읽은 글'
          }
        />
      </div>
    </main>
  );
}
