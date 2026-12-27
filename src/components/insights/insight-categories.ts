import type { InsightArticleSummary } from '@/components/insights/article-list';

// 인사이트 갈래. 값은 CMS 글의 category(slug) 칸을 쓴다.
// CMS 에 값이 없거나 아래에 없는 값이면 '기록'으로 본다(기존 글은 모두 기록).
export const INSIGHT_CATEGORIES = [
  {
    slug: 'record',
    label: '기록',
    intro: 'ZERO ONE IT 를 만들고 운영하며 겪은 일',
  },
  {
    slug: 'column',
    label: '칼럼',
    intro: '우리가 배우고 가르치는 방식에 대한 생각',
  },
  {
    slug: 'news-note',
    label: '소식 해설',
    intro: '밖에서 나온 IT 소식을 우리 눈으로 다시 읽기',
  },
] as const;

export type InsightCategory = (typeof INSIGHT_CATEGORIES)[number];
export type InsightCategorySlug = InsightCategory['slug'];

export const INSIGHT_AUTHOR_NAME = 'ZERO ONE IT 운영자';

export const insightCategoryPath = (slug: InsightCategorySlug) =>
  `/insights/category/${slug}`;

export const findInsightCategory = (slug: string | null | undefined) =>
  INSIGHT_CATEGORIES.find((category) => category.slug === slug);

export const resolveInsightCategory = (
  slug: string | null | undefined,
): InsightCategory => findInsightCategory(slug) ?? INSIGHT_CATEGORIES[0];

/** 소식 해설 글의 원문. */
export interface InsightSource {
  outlet: string;
  title: string;
  url: string;
}

// 원문은 CMS 본문의 인용 블록으로 적는다(CMS 칸을 새로 만들지 않는다).
//   title: "원문 · 요즘IT"
//   body : "원문 제목\nhttps://..."
export const parseInsightSource = (
  blocks: unknown,
): InsightSource | undefined => {
  if (!Array.isArray(blocks)) return undefined;
  for (const block of blocks) {
    const { __component, title, body } = (block ?? {}) as {
      __component?: unknown;
      title?: unknown;
      body?: unknown;
    };
    if (__component !== 'shared.quote') continue;
    if (typeof title !== 'string' || typeof body !== 'string') continue;
    const outlet = title.match(/^\s*원문\s*·\s*(.+?)\s*$/)?.[1];
    const url = body.match(/https?:\/\/[^\s<>"')\]]+/)?.[0];
    if (!outlet || !url) continue;
    const sourceTitle = body.replace(url, '').replace(/\s+/g, ' ').trim();
    return { outlet, title: sourceTitle || url, url };
  }
  return undefined;
};

export const isInsightSourceBlock = (block: unknown) =>
  parseInsightSource([block]) !== undefined;

export interface InsightEntry extends InsightArticleSummary {
  category: InsightCategorySlug;
  publishedAt: string | null;
  source?: InsightSource;
}

const time = (value: string | null) => (value ? Date.parse(value) : 0);

export const sortByPublished = <T extends { publishedAt: string | null }>(
  entries: T[],
) => [...entries].sort((a, b) => time(b.publishedAt) - time(a.publishedAt));

export const countByCategory = (entries: InsightEntry[]) =>
  Object.fromEntries(
    INSIGHT_CATEGORIES.map(({ slug }) => [
      slug,
      entries.filter((entry) => entry.category === slug).length,
    ]),
  ) as Record<InsightCategorySlug, number>;

export const mostRead = (entries: InsightEntry[], size = 3) =>
  [...entries].sort((a, b) => b.viewCount - a.viewCount).slice(0, size);

const KST_MONTH = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul',
  year: 'numeric',
  month: 'long',
});

const KST_DATE = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul',
  year: 'numeric',
  month: 'long',
  day: 'numeric',
});

export const formatInsightDate = (value: string | null | undefined) =>
  value && !Number.isNaN(Date.parse(value))
    ? KST_DATE.format(new Date(value))
    : null;

export const formatInsightMonth = (value: string | null | undefined) =>
  value && !Number.isNaN(Date.parse(value))
    ? KST_MONTH.format(new Date(value))
    : null;

/**
 * 글 끝에서 이어 읽을 것. 같은 갈래 다음 글은 바로 앞서 나온(더 오래된) 글이다.
 * 한 방향으로만 이어야 두 글이 서로를 가리키지 않는다. 가장 오래된 글은 없다.
 */
export const pickContinuation = (
  entries: InsightEntry[],
  slug: string,
  fallback: InsightCategorySlug = INSIGHT_CATEGORIES[0].slug,
) => {
  const sorted = sortByPublished(entries);
  const category =
    sorted.find((entry) => entry.slug === slug)?.category ?? fallback;
  const same = sorted.filter((entry) => entry.category === category);
  const index = same.findIndex((entry) => entry.slug === slug);
  // 목록에 없는 글(옛 개념글)은 그 갈래 최신 글로 잇는다.
  const next = index < 0 ? same[0] : same[index + 1];
  const others = INSIGHT_CATEGORIES.filter((item) => item.slug !== category)
    .map((item) => sorted.find((entry) => entry.category === item.slug))
    .filter((entry): entry is InsightEntry => entry !== undefined);
  return { next, others, sameCount: same.length };
};

type ContinuationEntry = Pick<InsightEntry, 'slug' | 'title' | 'category'>;

/** 글 상세가 쓰는 갈래 정보. 서버에서 만들어 화면에 넘긴다. */
export interface InsightArticleContext {
  category: InsightCategorySlug;
  publishedAt: string | null;
  source?: InsightSource;
  next?: ContinuationEntry;
  others: ContinuationEntry[];
  sameCount: number;
}

const toContinuation = ({ slug, title, category }: InsightEntry) => ({
  slug,
  title,
  category,
});

export const buildArticleContext = (
  entries: InsightEntry[],
  slug: string,
  meta:
    | {
        categorySlug: string | null;
        publishedAt: string | null;
        source?: InsightSource;
      }
    | undefined,
): InsightArticleContext => {
  const category = resolveInsightCategory(meta?.categorySlug).slug;
  const { next, others, sameCount } = pickContinuation(entries, slug, category);
  return {
    category,
    publishedAt: meta?.publishedAt ?? null,
    source: meta?.source,
    next: next && toContinuation(next),
    others: others.map(toContinuation),
    sameCount,
  };
};

export const SITE_ORIGIN = 'https://www.zeroone.it.kr';
