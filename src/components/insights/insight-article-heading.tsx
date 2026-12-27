import { ChevronRight, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import {
  ArticleTopActions,
  SocialProofLine,
} from '@/components/insights/article-v2-components';
import {
  findInsightCategory,
  formatInsightDate,
  INSIGHT_AUTHOR_NAME,
  type InsightArticleContext,
  insightCategoryPath,
} from '@/components/insights/insight-categories';

const CRUMB_LINK =
  'inline-flex min-h-550 min-w-550 items-center justify-center underline underline-offset-2';

/** 상단 띠의 돌아가기: 갈래가 있으면 갈래 목록으로 간다. */
export function InsightBackLink({
  context,
}: {
  context?: InsightArticleContext;
}) {
  const found = findInsightCategory(context?.category);
  return (
    <Link
      href={found ? insightCategoryPath(found.slug) : '/insights'}
      className="font-designer-13b inline-flex min-h-550 min-w-550 items-center text-text-inverse"
    >
      ← {found?.label ?? '인사이트'}
    </Link>
  );
}

/**
 * 글 머리: 빵부스러기(인사이트 › 갈래 › 주제), 제목, 글쓴이 줄, 원문 상자.
 * 읽기 전용 화면은 `actions` 를 넘기지 않아 저장·도움됐어요가 없다.
 */
export function InsightArticleHeading({
  context,
  topic,
  title,
  minutes,
  actions,
  proof,
}: {
  context?: InsightArticleContext;
  topic: string;
  title: string;
  minutes: number;
  // 저장·도움됐어요는 하단 InsightArticleActions 와 같은 쿼리 캐시를 공유해서
  // 상태가 같이 움직인다(핫픽스 2026-09-17 ask 2).
  actions?: Parameters<typeof ArticleTopActions>[0];
  proof: Parameters<typeof SocialProofLine>[0];
}) {
  const found = findInsightCategory(context?.category);
  const published = formatInsightDate(context?.publishedAt);
  const source = context?.source;
  return (
    <>
      {found ? (
        <nav aria-label="현재 위치">
          <ol className="font-designer-13m flex flex-wrap items-center gap-25 text-text-subtle">
            <li>
              <Link href="/insights" className={CRUMB_LINK}>
                인사이트
              </Link>
            </li>
            <li className="flex items-center gap-25">
              <ChevronRight className="size-175" aria-hidden="true" />
              <Link
                href={insightCategoryPath(found.slug)}
                className={CRUMB_LINK}
              >
                {found.label}
              </Link>
            </li>
            <li aria-current="page" className="flex items-center gap-25">
              <ChevronRight className="size-175" aria-hidden="true" />
              {topic}
            </li>
          </ol>
        </nav>
      ) : (
        <p className="font-designer-12b text-text-subtlest">{topic}</p>
      )}
      <h1 className="mt-100 break-keep text-[26px] font-bold leading-[1.35] text-text-strong sm:text-[34px]">
        {title}
      </h1>
      <div className="mt-150 flex flex-wrap items-center justify-between gap-150">
        {/* 글쓴이는 이름으로만 밝힌다(내부 계정 메일은 화면에 내지 않는다). */}
        <p className="font-designer-14m flex flex-wrap items-center gap-x-100 text-text-subtle">
          <b className="font-designer-14b w-full text-text-strong sm:w-auto">
            {INSIGHT_AUTHOR_NAME}
          </b>
          {published && (
            <span className="whitespace-nowrap">발행 {published}</span>
          )}
          <span className="whitespace-nowrap">읽는 데 {minutes}분</span>
        </p>
        {actions && <ArticleTopActions {...actions} />}
      </div>
      <SocialProofLine {...proof} />
      {source && (
        <a
          href={source.url}
          target="_blank"
          rel="nofollow noopener noreferrer"
          data-testid="insight-source-box"
          className="mt-200 flex items-center gap-150 rounded-150 border border-border-default bg-background-alternative px-200 py-150"
        >
          <ExternalLink
            className="size-200 flex-none text-text-subtle"
            aria-hidden="true"
          />
          <span className="font-designer-13m min-w-0 text-text-subtle">
            원문 · {source.outlet}
            <b className="font-designer-15b block break-keep text-text-strong">
              {source.title}
            </b>
          </span>
        </a>
      )}
    </>
  );
}
