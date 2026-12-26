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

export const SITE_ORIGIN = 'https://www.zeroone.it.kr';
const SITE_NAME = 'ZERO ONE IT';
const TITLE_LIMIT = 60;
const DESCRIPTION_LIMIT = 120;

export const loadArticleMeta = async (slug: string) =>
  getInsightArticleMeta()
    .then((all) => all.get(slug))
    .catch((error: unknown) => {
      console.error('[insights] 글 갈래 조회 실패', error);
      return undefined;
    });

const clip = (value: string) =>
  value.length > DESCRIPTION_LIMIT
    ? `${value.slice(0, DESCRIPTION_LIMIT - 1).trimEnd()}…`
    : value;

// 표지 없는 글은 갈래별 기본 이미지를 쓴다. 글마다 만드는 카드는 아직 없다.
const imageOf = (document: InsightArticleSeoDocument, category: string) =>
  document.coverUrl ?? `${SITE_ORIGIN}/images/og-insights-${category}.png`;

// 루트 layout 의 openGraph 를 글 값으로 덮어쓴다. 같은 property 가 두 벌이면
// 크롤러는 앞의 사이트 공통 값을 읽는다.
export const buildArticleMetadata = (
  document: InsightArticleSeoDocument,
  meta?: InsightArticleMeta,
): Metadata => {
  const category = resolveInsightCategory(meta?.categorySlug);
  const full = `${document.title} · ${category.label} · ${SITE_NAME}`;
  const title =
    full.length > TITLE_LIMIT ? `${document.title} · ${SITE_NAME}` : full;
  const description = clip(document.publicSummary);
  const url = `${SITE_ORIGIN}${document.canonicalPath}`;
  const images = [imageOf(document, category.slug)];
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
      description: clip(document.publicSummary),
      abstract: document.publicSummary,
      url,
      mainEntityOfPage: url,
      articleSection: category.label,
      ...(meta?.publishedAt ? { datePublished: meta.publishedAt } : {}),
      dateModified: document.updatedAt,
      isAccessibleForFree,
      image: imageOf(document, category.slug),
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
