import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  getNewsPageInServer,
  NEWS_PAGE_SIZE,
} from '@/api/endpoints/news/news.server';
import { JsonLd } from '@/components/common/seo/json-ld';
import PublicSeoHead from '@/components/common/seo/public-seo-head';
import { formatNewsDate, newsUrl } from '@/components/news/news-content';
import {
  NewsPagination,
  newsListPath,
} from '@/components/news/news-pagination';
import { NewsSnsCard } from '@/components/news/news-sns-card';
import { resolveNewsSourceLogo } from '@/components/news/news-source-logo';
import {
  NewsSourceMark,
  NewsThumbnail,
} from '@/components/news/news-thumbnail';
import { NewsVideoCard } from '@/components/news/news-video-card';
import { parseYoutubeVideoId } from '@/components/news/news-video-id';
import { createUrl, SEO_CONFIG } from '@/utils/seo';

// 공통 레이아웃의 공유 태그를 끈다. 켜 두면 사이트 기본 이미지가 먼저 나와
// 카톡 같은 곳이 소식 사진 대신 그것을 쓴다. 공유 태그는 PublicSeoHead 가 낸다.
export const metadata: Metadata = {
  openGraph: null,
  twitter: { card: 'summary_large_image' },
};

const DESCRIPTION =
  '토스, 네이버, 카카오, 당근 개발팀이 공개한 글을 골라 개발자가 아닌 사람도 읽을 수 있게 풀어 씁니다. 원문 링크와 핵심 요약을 함께 확인할 수 있습니다.';

const parsePage = (value: string | string[] | undefined) =>
  typeof value === 'string' && /^[1-9]\d{0,5}$/.test(value) ? Number(value) : 1;

export default async function NewsListPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[] }>;
}) {
  const page = parsePage((await searchParams).page);
  const news = await getNewsPageInServer(page - 1);
  if (!news || (page > 1 && news.items.length === 0)) notFound();

  const totalPages = Math.max(
    1,
    Math.ceil(news.totalElements / NEWS_PAGE_SIZE),
  );
  const title =
    page > 1
      ? `IT 소식 ${page}페이지: 국내 개발팀 글 풀이 | ${SEO_CONFIG.siteName}`
      : `IT 소식: 국내 개발팀 글을 쉽게 풀어 씁니다 | ${SEO_CONFIG.siteName}`;
  const canonical = createUrl(newsListPath(page));

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-200 px-200 py-400 sm:px-300">
      <PublicSeoHead
        title={title}
        description={DESCRIPTION}
        canonical={canonical}
        image={createUrl(SEO_CONFIG.ogImage)}
      />
      <link
        rel="alternate"
        type="application/rss+xml"
        title="ZERO ONE IT 소식"
        href={createUrl('/rss.xml')}
      />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'IT 소식',
          description: DESCRIPTION,
          url: canonical,
          mainEntity: {
            '@type': 'ItemList',
            itemListElement: news.items.map((item, index) => ({
              '@type': 'ListItem',
              position: (page - 1) * NEWS_PAGE_SIZE + index + 1,
              name: item.title,
              url: newsUrl(item.newsId),
            })),
          },
        }}
      />
      <h1 className="font-designer-28b text-text-strong">IT 소식</h1>
      {news.items.length === 0 ? (
        <p className="font-designer-16r text-text-subtle">
          아직 올라온 소식이 없어요.
        </p>
      ) : (
        <ul>
          {news.items.map((item) =>
            !item.snsPost && parseYoutubeVideoId(item.originalUrl) ? (
              <li key={item.newsId} className="py-150">
                <NewsVideoCard
                  videoId={parseYoutubeVideoId(item.originalUrl) as string}
                  title={item.title}
                  channel={item.sourceLabel}
                  sourceLogoSrc={resolveNewsSourceLogo(item)?.src}
                  publishedAt={item.publishedAt}
                  summary={item.summary}
                  detailHref={`/news/${item.newsId}`}
                  headingLevel="h2"
                  testId="news-list-video-item"
                  className="rounded-200 border"
                />
              </li>
            ) : item.snsPost ? (
              <li key={item.newsId} className="py-150">
                <h2 className="sr-only">
                  <Link href={`/news/${item.newsId}`}>{item.title}</Link>
                </h2>
                <NewsSnsCard
                  post={item.snsPost}
                  summary={item.summary}
                  detailHref={`/news/${item.newsId}`}
                  testId="news-list-sns-item"
                  className="rounded-200 border"
                />
              </li>
            ) : (
              <li
                key={item.newsId}
                className="flex gap-200 border-t border-border-subtle py-250 first:border-t-0"
              >
                <div className="min-w-0 flex-1">
                  <h2>
                    <Link
                      href={`/news/${item.newsId}`}
                      className="font-designer-18b line-clamp-2 min-h-550 text-text-strong hover:text-rose-700"
                    >
                      {item.title}
                    </Link>
                  </h2>
                  <p className="font-designer-15r mt-50 line-clamp-2 text-text-subtle">
                    {item.summary}
                  </p>
                  <p className="font-designer-13m mt-75 flex flex-wrap items-center gap-x-100 text-text-subtle">
                    <span className="inline-flex items-center gap-75">
                      <NewsSourceMark item={item} />
                      {item.sourceLabel}
                    </span>
                    <time dateTime={item.publishedAt}>
                      {formatNewsDate(item.publishedAt)}
                    </time>
                  </p>
                </div>
                <NewsThumbnail item={item} />
              </li>
            ),
          )}
        </ul>
      )}
      <NewsPagination page={page} totalPages={totalPages} />
    </div>
  );
}
