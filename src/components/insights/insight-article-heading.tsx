import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import {
  findInsightCategory,
  type InsightCategorySlug,
  insightCategoryPath,
} from '@/components/insights/insight-categories';

const CRUMB_LINK =
  'inline-flex min-h-550 items-center underline underline-offset-2';

/** 글 머리: 빵부스러기(인사이트 › 갈래 › 주제)와 제목. */
export function InsightArticleHeading({
  category,
  topic,
  title,
}: {
  category?: InsightCategorySlug;
  topic: string;
  title: string;
}) {
  const found = findInsightCategory(category);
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
            <ChevronRight className="size-175" aria-hidden="true" />
            <li>
              <Link
                href={insightCategoryPath(found.slug)}
                className={CRUMB_LINK}
              >
                {found.label}
              </Link>
            </li>
            <ChevronRight className="size-175" aria-hidden="true" />
            <li aria-current="page">{topic}</li>
          </ol>
        </nav>
      ) : (
        <p className="font-designer-12b text-text-subtlest">{topic}</p>
      )}
      <h1 className="mt-100 break-keep text-[26px] font-bold leading-[1.35] text-text-strong sm:text-[34px]">
        {title}
      </h1>
    </>
  );
}
