import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { BreadcrumbList, JsonLd } from '@/components/common/seo/json-ld';
import {
  findInsightCategory,
  type InsightCategory,
  insightCategoryPath,
} from '@/components/insights/insight-categories';
import { InsightCategoryTabs } from '@/components/insights/insight-category-tabs';
import { InsightCardSkeletons } from '@/components/insights/insight-list-fallbacks';
import { loadInsightEntries } from '@/components/insights/insight-listing.server';
import {
  InsightListingScreen,
  ListingHeader,
} from '@/components/insights/insight-listing-screen';

const SITE_ORIGIN = 'https://www.zeroone.it.kr';

export const dynamic = 'force-dynamic';
interface Props {
  params: Promise<{ slug: string }>;
}

// 정해진 세 갈래 밖의 주소는 404 다. 응답을 흘려보내기 전에 확인한다.
const requireCategory = async ({ params }: Props) => {
  const category = findInsightCategory((await params).slug);
  if (!category) notFound();
  return category;
};

const loadCategory = async (category: InsightCategory) => {
  const entries = await loadInsightEntries();
  const articles = entries.filter((entry) => entry.category === category.slug);
  return { entries, articles };
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const category = await requireCategory(props);
  const { articles } = await loadCategory(category);
  const title = `${category.label} · ZERO ONE IT`;
  const url = `${SITE_ORIGIN}${insightCategoryPath(category.slug)}`;
  const images = [`${SITE_ORIGIN}/images/og-insights-${category.slug}.png`];
  return {
    title,
    description: category.intro,
    alternates: { canonical: url },
    // 글이 없는 갈래는 색인하지 않는다. 사이트맵에서도 빠진다.
    robots: { index: articles.length > 0, follow: true },
    openGraph: {
      type: 'website',
      locale: 'ko_KR',
      siteName: 'ZERO ONE IT',
      title,
      description: category.intro,
      url,
      images,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: category.intro,
      images,
    },
  };
}

async function CategoryListing({ category }: { category: InsightCategory }) {
  const { entries, articles } = await loadCategory(category);
  const url = `${SITE_ORIGIN}${insightCategoryPath(category.slug)}`;
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: `${category.label} · ZERO ONE IT`,
          description: category.intro,
          url,
          mainEntity: {
            '@type': 'ItemList',
            itemListElement: articles.map((article, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              name: article.title,
              url: `${SITE_ORIGIN}/insights/${encodeURIComponent(article.slug)}`,
            })),
          },
        }}
      />
      <BreadcrumbList
        items={[
          { name: '인사이트', url: `${SITE_ORIGIN}/insights` },
          { name: category.label, url },
        ]}
      />
      <InsightListingScreen category={category} entries={entries} />
    </>
  );
}

export default async function InsightCategoryPage(props: Props) {
  const category = await requireCategory(props);
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-14100 px-200 pt-300 pb-500 lg:pt-600 lg:pb-800">
          <ListingHeader category={category} />
          <div className="mt-250 lg:mt-300">
            <InsightCategoryTabs current={category.slug} />
          </div>
          <div className="mt-200 lg:mt-250">
            <InsightCardSkeletons />
          </div>
        </main>
      }
    >
      <CategoryListing category={category} />
    </Suspense>
  );
}
