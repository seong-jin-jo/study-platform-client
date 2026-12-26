import Link from 'next/link';
import {
  countByCategory,
  INSIGHT_CATEGORIES,
  type InsightCategorySlug,
  type InsightEntry,
  insightCategoryPath,
} from '@/components/insights/insight-categories';
import { InsightCategoryIcon } from '@/components/insights/insight-category-icon';

const TAB =
  'font-designer-16m -mb-px inline-flex min-h-550 flex-none items-center gap-75 border-b-2 px-125 active:bg-fill-neutral-default-default';
const ON = 'border-text-strong font-designer-16b text-text-strong';
const OFF = 'border-transparent text-text-subtle hover:text-text-strong';

export function InsightCategoryTabs({
  current,
  entries,
}: {
  current?: InsightCategorySlug;
  entries: InsightEntry[];
}) {
  const counts = countByCategory(entries);
  return (
    <nav
      aria-label="갈래"
      className="-mx-200 flex gap-50 overflow-x-auto border-b border-border-subtle px-200 [scrollbar-width:none] sm:mx-0 sm:px-0"
    >
      <Link
        href="/insights"
        aria-current={current ? undefined : 'page'}
        className={`${TAB} ${current ? OFF : ON}`}
      >
        전체
        <span className="font-designer-13m text-text-subtlest">
          {entries.length}
        </span>
      </Link>
      {INSIGHT_CATEGORIES.map(({ slug, label }) => (
        <Link
          key={slug}
          href={insightCategoryPath(slug)}
          aria-current={current === slug ? 'page' : undefined}
          className={`${TAB} ${current === slug ? ON : OFF}`}
        >
          <InsightCategoryIcon slug={slug} />
          {label}
          <span className="font-designer-13m text-text-subtlest">
            {counts[slug]}
          </span>
        </Link>
      ))}
    </nav>
  );
}
