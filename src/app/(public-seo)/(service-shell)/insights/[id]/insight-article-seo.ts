import type { Metadata } from 'next';
import type { InsightArticleSeoDocument } from '@/api/endpoints/seo/insight-seo.server';
import {
  getInsightArticleMeta,
  type InsightArticleMeta,
} from '@/api/product/article-access';
import {
  insightCategoryPath,
  resolveInsightCategory,
} from '@/components/insights/insight-categories';
import { withDetailTimeout } from '@/components/insights/insight-listing.server';

export const SITE_ORIGIN = 'https://www.zeroone.it.kr';
const SITE_NAME = 'ZERO ONE IT';
const TITLE_LIMIT = 60;
const DESCRIPTION_LIMIT = 120;

export const loadArticleMeta = async (slug: string) =>
  withDetailTimeout(
    getInsightArticleMeta()
      .then((all) => all.get(slug))
      .catch((error: unknown) => {
        console.error('[insights] 글 갈래 조회 실패', error);
        return undefined;
      }),
    undefined,
  );

// CMS 본문의 첫 문단을 마크다운 기호 없이 뽑는다.
export const firstParagraph = (blocks: unknown): string => {
  if (!Array.isArray(blocks)) return '';
  for (const block of blocks) {
    const { __component, body } = (block ?? {}) as {
      __component?: unknown;
      body?: unknown;
    };
    if (__component !== 'shared.rich-text' || typeof body !== 'string')
      continue;
    for (const paragraph of body.split(/\n\s*\n/)) {
      if (/^\s*(#|\||```|!\[|<|---)/.test(paragraph)) continue;
      const text = paragraph
        .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
        .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
        .replace(/<[^>]*>/g, '')
        .replace(/^[>\-\s]+|[*_`]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
      if (text) return text;
    }
  }
  return '';
};

const clip = (value: string) =>
  value.length > DESCRIPTION_LIMIT
    ? `${value.slice(0, DESCRIPTION_LIMIT - 1).trimEnd()}…`
    : value;

// 표지 없는 글은 글마다 만드는 카드(/og/insights/{slug}.png)를 쓴다.
const imageOf = (document: InsightArticleSeoDocument) =>
  document.coverUrl ??
  `${SITE_ORIGIN}/og/insights/${document.canonicalPath.replace('/insights/', '')}.png`;

// 루트 layout 의 openGraph 를 글 값으로 덮어쓴다. 같은 property 가 두 벌이면
// 크롤러는 앞의 사이트 공통 값을 읽는다.
export const buildArticleMetadata = (
  document: InsightArticleSeoDocument,
  meta?: InsightArticleMeta,
  summary = document.publicSummary,
): Metadata => {
  const category = resolveInsightCategory(meta?.categorySlug);
  const full = `${document.title} · ${category.label} · ${SITE_NAME}`;
  const title =
    full.length > TITLE_LIMIT ? `${document.title} · ${SITE_NAME}` : full;
  const description = clip(summary);
  const url = `${SITE_ORIGIN}${document.canonicalPath}`;
  const images = [imageOf(document)];
  return {
    title,
    description,
    alternates: { canonical: url },
    robots: { index: true, follow: true },
    openGraph: {
      type: 'article',
      locale: 'ko_KR',
      siteName: SITE_NAME,
      title,
      description,
      url,
      section: category.label,
      ...(meta?.publishedAt ? { publishedTime: meta.publishedAt } : {}),
      modifiedTime: document.updatedAt,
      images,
    },
    twitter: { card: 'summary_large_image', title, description, images },
  };
};

export const buildArticleSchema = (
  document: InsightArticleSeoDocument,
  meta: InsightArticleMeta | undefined,
  isAccessibleForFree: boolean,
  summary = document.publicSummary,
) => {
  const category = resolveInsightCategory(meta?.categorySlug);
  const url = `${SITE_ORIGIN}${document.canonicalPath}`;
  const organization = {
    '@type': 'Organization',
    name: SITE_NAME,
    url: SITE_ORIGIN,
  };
  return {
    schema: {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: document.title,
      description: clip(summary),
      abstract: summary,
      url,
      mainEntityOfPage: url,
      articleSection: category.label,
      ...(meta?.publishedAt ? { datePublished: meta.publishedAt } : {}),
      dateModified: document.updatedAt,
      isAccessibleForFree,
      image: imageOf(document),
      // 사람 프로필이 있는 글쓴이만 Person 으로 밝힌다.
      author: document.author.canonicalPath
        ? {
            '@type': 'Person',
            name: document.author.name,
            url: `${SITE_ORIGIN}${document.author.canonicalPath}`,
          }
        : organization,
      publisher: {
        ...organization,
        logo: {
          '@type': 'ImageObject',
          url: `${SITE_ORIGIN}/images/og-image.png`,
        },
      },
      ...(meta?.source ? { isBasedOn: meta.source.url } : {}),
    },
    breadcrumbs: [
      { name: '인사이트', url: `${SITE_ORIGIN}/insights` },
      {
        name: category.label,
        url: `${SITE_ORIGIN}${insightCategoryPath(category.slug)}`,
      },
      { name: document.title, url },
    ],
  };
};
