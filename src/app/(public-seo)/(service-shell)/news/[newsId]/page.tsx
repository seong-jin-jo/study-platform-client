import { ExternalLink } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getNewsDetailInServer } from '@/api/endpoints/news/news.server';
import { JsonLd } from '@/components/common/seo/json-ld';
import PublicSeoHead from '@/components/common/seo/public-seo-head';
import ShareButton from '@/components/common/share/share-button';
import {
  formatNewsDate,
  newsDescription,
  newsUrl,
  splitParagraphs,
} from '@/components/news/news-content';
import { NewsSnsEmbed } from '@/components/news/news-sns-embed';
import { NewsHeroImage } from '@/components/news/news-thumbnail';
import { NewsVideoPlayer } from '@/components/news/news-video-card';
import { parseYoutubeVideoId } from '@/components/news/news-video-id';
import { safeExternalUrl } from '@/utils/external-url';
import { createUrl, SEO_CONFIG } from '@/utils/seo';

// 공통 레이아웃의 공유 태그를 끈다. 켜 두면 사이트 기본 이미지가 먼저 나와
// 카톡 같은 곳이 소식 사진 대신 그것을 쓴다. 공유 태그는 PublicSeoHead 가 낸다.
export const metadata: Metadata = {
  openGraph: null,
  twitter: { card: 'summary_large_image' },
};

const parseNewsId = (value: string) => {
  const newsId = Number(value);
  return /^[1-9]\d*$/.test(value) && Number.isSafeInteger(newsId)
    ? newsId
    : undefined;
};

export default async function NewsDetailPage({
  params,
}: {
  params: Promise<{ newsId: string }>;
}) {
  const newsId = parseNewsId((await params).newsId);
  if (!newsId) notFound();
  const news = await getNewsDetailInServer(newsId);
  if (!news) notFound();

  const canonical = newsUrl(news.newsId);
  const description = newsDescription(news);
  const commentary = splitParagraphs(news.commentary);
  const originalUrl = safeExternalUrl(news.originalUrl);
  const snsPost = news.snsPost ?? undefined;
  const videoId = snsPost ? null : parseYoutubeVideoId(news.originalUrl);
  const image =
    safeExternalUrl(news.imageUrl ?? snsPost?.imageUrl) ??
    createUrl(SEO_CONFIG.ogImage);
  const publisher = {
    '@type': 'Organization',
    name: SEO_CONFIG.siteName,
    url: SEO_CONFIG.baseUrl,
  };
  const pageSchema = {
    '@context': 'https://schema.org',
    mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
    description,
    image,
    datePublished: news.publishedAt,
    dateModified: news.updatedAt,
    publisher,
    ...(originalUrl ? { isBasedOn: originalUrl } : {}),
  };
  // 원문은 다른 회사 글이다. 우리 해설이 있을 때만 글(Article)이라고 밝히고,
  // 글쓴이는 원문 저자가 아니라 해설을 쓴 제로원으로 적는다.
  const structuredData =
    commentary.length > 0
      ? {
          ...pageSchema,
          '@type': 'Article',
          headline: news.title,
          articleBody: commentary.join('\n\n'),
          author: publisher,
        }
      : { ...pageSchema, '@type': 'WebPage', name: news.title };

  return (
    <article className="mx-auto flex w-full max-w-3xl flex-col gap-300 px-200 py-400 sm:px-300">
      <PublicSeoHead
        title={`${news.title} | ${SEO_CONFIG.siteName}`}
        description={description}
        canonical={canonical}
        indexable={news.indexable}
        ogType="article"
        image={image}
        publishedTime={news.publishedAt}
        modifiedTime={news.updatedAt}
      />
      <JsonLd data={structuredData} />
      <header className="flex flex-col gap-100">
        <Link
          href="/news"
          className="font-designer-14b inline-flex min-h-550 items-center self-start text-rose-700"
        >
          IT 소식
        </Link>
        <h1 className="font-designer-28b break-keep text-text-strong">
          {news.title}
        </h1>
        <div className="flex items-center justify-between gap-150">
          <p className="font-designer-14r flex flex-wrap gap-x-100 text-text-subtle">
            <span>{news.sourceLabel}</span>
            <time dateTime={news.publishedAt}>
              {formatNewsDate(news.publishedAt)}
            </time>
          </p>
          <ShareButton
            surface="news_detail"
            path={`/news/${news.newsId}`}
            title={news.title}
          />
        </div>
      </header>
      {snsPost ? (
        // X·Threads 글은 원문(공식 임베드, 실패하면 우리 카드)이 본문이고 우리 요약은 "제로원 한 줄"로 곁들인다.
        <NewsSnsEmbed post={snsPost} summary={news.summary} />
      ) : videoId ? (
        // 유튜브 영상 소식: 썸네일과 재생 버튼만 그리고, 누르면 그 자리에서 임베드로 바뀐다.
        <>
          <NewsVideoPlayer videoId={videoId} title={news.title} />
          <p className="font-designer-18r whitespace-pre-line text-text-default">
            {news.summary}
          </p>
        </>
      ) : (
        <>
          <NewsHeroImage imageUrl={news.imageUrl} title={news.title} />
          <p className="font-designer-18r whitespace-pre-line text-text-default">
            {news.summary}
          </p>
        </>
      )}
      {commentary.length > 0 && (
        <section className="flex flex-col gap-200">
          <h2 className="font-designer-20b text-text-strong">제로원 해설</h2>
          {commentary.map((paragraph, index) => (
            <p
              // biome-ignore lint/suspicious/noArrayIndexKey: 서버에서 한 번 그리는 고정 순서 문단
              key={index}
              className="font-designer-16r whitespace-pre-line text-text-default"
            >
              {paragraph}
            </p>
          ))}
        </section>
      )}
      {originalUrl && (
        <a
          href={originalUrl}
          target="_blank"
          rel={
            news.sourceType === 'MEMBER_SHARE'
              ? 'noopener noreferrer nofollow ugc'
              : 'noopener noreferrer'
          }
          className="font-designer-16b inline-flex min-h-550 items-center gap-75 self-start text-rose-700"
        >
          {videoId ? '유튜브에서 보기' : `${news.sourceLabel} 원문 보기`}
          <ExternalLink aria-hidden className="size-200" />
        </a>
      )}
    </article>
  );
}
