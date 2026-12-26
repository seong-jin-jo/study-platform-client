import { Newspaper, NotebookPen, PenLine } from 'lucide-react';
import type { InsightCategorySlug } from '@/components/insights/insight-categories';

const ICONS = {
  record: NotebookPen,
  column: PenLine,
  'news-note': Newspaper,
} as const;

export function InsightCategoryIcon({
  slug,
  className = 'size-175',
}: {
  slug: InsightCategorySlug;
  className?: string;
}) {
  const Icon = ICONS[slug];
  return <Icon className={`${className} flex-none`} aria-hidden="true" />;
}
