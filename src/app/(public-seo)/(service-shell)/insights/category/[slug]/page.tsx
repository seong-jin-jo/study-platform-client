import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { BreadcrumbList, JsonLd } from '@/components/common/seo/json-ld';
import {
  findInsightCategory,
  insightCategoryPath,
} from '@/components/insights/insight-categories';
import { loadInsightEntries } from '@/components/insights/insight-listing.server';
import { InsightListingScreen } from '@/components/insights/insight-listing-screen';

const SITE_ORIGIN = 'https://www.zeroone.it.kr';

export const dynamic = 'force-dynamic';
interface Props {
  params: Promise<{ slug: string }>;
}

const load = async ({ params }: Props) => {
  // 정해진 세 갈래 밖의 주소는 404 다.
  const category = findInsightCategory((await params).slug);
  if (!category) notFound();
  const entries = await loadInsightEntries();
  const articles = entries.filter((entry) => entry.category === category.slug);
  return { category, entries, articles };
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { category, articles } = await load(props);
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

export default async function InsightCategoryPage(props: Props) {
  const { category, entries, articles } = await load(props);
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
