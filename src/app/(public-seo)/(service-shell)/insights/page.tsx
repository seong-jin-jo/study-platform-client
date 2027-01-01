import type { Metadata } from 'next';
import {
  getInsightMapForSeo,
  getInsightSitemapResourcesInServer,
} from '@/api/endpoints/seo/insight-seo.server';
import AdSlot from '@/components/common/ad-slot';
import { JsonLd } from '@/components/common/seo/json-ld';
import { listInsightArticles } from '@/components/insights/article-list';
import { InsightArticleList } from '@/components/insights/insight-article-list';
import { generateMetadata as generateSEOMetadata } from '@/utils/seo';

const DESCRIPTION =
  'ZERO ONE IT 를 만들고 운영하며 겪은 일을 적습니다. 장애 포스트모템, AI 코딩 도구 비교 같은 아티클입니다. 바이브코딩으로 서비스를 운영하는 분께 권합니다.';

export const metadata: Metadata = generateSEOMetadata({
  title: '인사이트: 장애 기록과 AI 코딩 도구 비교',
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
  const [islands, dates] = await Promise.all([
    getInsightMapForSeo(),
    // 날짜 목록이 실패해도 글 목록은 보인다.
    getInsightSitemapResourcesInServer({ types: 'ARTICLE' }).catch(() => []),
  ]);
  const articles = listInsightArticles(islands, dates);
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'ZERO ONE IT 인사이트',
    description: DESCRIPTION,
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: articles.map((article, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: article.title,
        url: `https://www.zeroone.it.kr/insights/${article.slug}`,
      })),
    },
  };

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-300 px-200 py-400 sm:px-300">
      <JsonLd data={schema} />
      <header className="flex flex-col gap-75">
        <h1 className="font-designer-28b text-text-strong">인사이트</h1>
        <p className="font-designer-15r break-keep text-text-subtle">
          {DESCRIPTION}
        </p>
      </header>
      <InsightArticleList articles={articles} />
      <AdSlot placement="insights" />
    </main>
  );
}
