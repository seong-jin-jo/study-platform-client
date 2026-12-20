import { getNewsPageInServer } from '@/api/endpoints/news/news.server';
import { newsDescription, newsUrl } from '@/components/news/news-content';
import type { NewsDetail } from '@/types/news/news';
import { createUrl, SEO_CONFIG } from '@/utils/seo';
import { escapeXml } from '@/utils/xml';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const FEED_SIZE = 50;

const toRssDate = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toUTCString();
};

const renderItem = (news: NewsDetail) => {
  const link = escapeXml(newsUrl(news.newsId));
  const publishedAt = toRssDate(news.publishedAt);
  return [
    '<item>',
    `<title>${escapeXml(news.title)}</title>`,
    `<link>${link}</link>`,
    `<guid isPermaLink="true">${link}</guid>`,
    `<description>${escapeXml(newsDescription(news))}</description>`,
    `<category>${escapeXml(news.sourceLabel)}</category>`,
    ...(publishedAt ? [`<pubDate>${publishedAt}</pubDate>`] : []),
    '</item>',
  ].join('');
};

const renderFeed = (items: NewsDetail[]) =>
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>',
    '<title>ZERO ONE IT 소식</title>',
    `<link>${createUrl('/news')}</link>`,
    `<atom:link href="${createUrl('/rss.xml')}" rel="self" type="application/rss+xml"/>`,
    `<description>${escapeXml(SEO_CONFIG.description)}</description>`,
    '<language>ko</language>',
    ...items.map(renderItem),
    '</channel></rss>',
  ].join('');

const failure = (status: 404 | 503) =>
  new Response(status === 404 ? 'Not found' : 'Feed temporarily unavailable', {
    status,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
      ...(status === 503 ? { 'Retry-After': '60' } : {}),
    },
  });

export async function GET() {
  try {
    const news = await getNewsPageInServer(0, FEED_SIZE);
    if (!news) return failure(404);
    return new Response(renderFeed(news.items), {
      headers: {
        'Content-Type': 'application/rss+xml; charset=utf-8',
        'Cache-Control': 'public, max-age=300, s-maxage=600',
      },
    });
  } catch (error) {
    console.error('[rss] 생성 실패', error);
    return failure(503);
  }
}
