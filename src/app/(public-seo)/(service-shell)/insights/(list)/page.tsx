import type { Metadata } from 'next';
import { JsonLd } from '@/components/common/seo/json-ld';
import { loadInsightEntries } from '@/components/insights/insight-listing.server';
import { InsightListingScreen } from '@/components/insights/insight-listing-screen';
import { generateMetadata as generateSEOMetadata } from '@/utils/seo';

const DESCRIPTION =
  'ZERO ONE IT 를 만들고 운영하며 겪은 일과 생각, 우리 눈으로 다시 읽은 IT 소식. 장애 포스트모템, AI 코딩 도구 비교, 칼럼을 모았습니다.';

export const metadata: Metadata = generateSEOMetadata({
  title: '인사이트',
  description: DESCRIPTION,
  path: '/insights',
  keywords: [
    '개발 인사이트',
    '포스트모템',
    'Claude Code',
    'Codex',
    '기술 블로그',
  ],
  canonicalUrl: 'https://www.zeroone.it.kr/insights',
});

export const dynamic = 'force-dynamic';

export default async function InsightsPage() {
  const entries = await loadInsightEntries(true);
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'ZERO ONE IT 인사이트',
    description: DESCRIPTION,
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: entries.map((article, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: article.title,
        url: `https://www.zeroone.it.kr/insights/${encodeURIComponent(article.slug)}`,
      })),
    },
  };

  return (
    <>
      <JsonLd data={schema} />
      <InsightListingScreen entries={entries} />
    </>
  );
}
