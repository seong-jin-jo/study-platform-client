'use client';

import { ExternalLink } from 'lucide-react';
import Link from 'next/link';
import HomeFeedCard, {
  formatHomeFeedTime,
} from '@/components/common/cards/home-feed-card';
import { HomeNewsCounts } from '@/components/news/home-news-counts';
import {
  NewsSourceMark,
  NewsThumbnail,
} from '@/components/news/news-thumbnail';
import { useNewsCommentaryLine } from '@/hooks/queries/news/use-news-commentary-line';
import type { HomeNewsItem } from '@/types/news/home-news';
import { safeExternalUrl } from '@/utils/external-url';

/**
 * 외부 기술블로그·기사 소식 한 건. 저작권상 제목·짧은 요약·우리 해설 한 줄·원문 링크만 둔다.
 */
export function HomeNewsArticleCard({
  item,
  className,
  showCommentaryLine = true,
}: {
  item: HomeNewsItem;
  className?: string;
  /** 픽 틀이 해설을 이미 인용하면 같은 글을 두 번 싣지 않는다. */
  showCommentaryLine?: boolean;
}) {
  const originalUrl = safeExternalUrl(item.originalUrl);
  const line = useNewsCommentaryLine(
    item.newsId,
    showCommentaryLine && Boolean(item.hasDetail),
  );
  const source =
    item.sourceType === 'MEMBER_SHARE'
      ? `${item.sourceLabel} 공유`
      : item.sourceLabel;

  return (
    <HomeFeedCard
      className={className}
      data-testid="home-news-item"
      data-news-layout="article"
    >
      <p className="font-designer-13m flex flex-wrap items-center gap-x-100 gap-y-50 text-text-subtle">
        <span className="inline-flex items-center gap-75">
          <NewsSourceMark item={item} />
          {source}
        </span>
        <span>{formatHomeFeedTime(item.publishedAt)}</span>
        <HomeNewsCounts item={item} />
      </p>
      <div className="mt-150 flex gap-175">
        <div className="min-w-0 flex-1">
          <h3 className="font-designer-16b text-text-strong">
            {item.hasDetail ? (
              <Link
                href={`/news/${item.newsId}`}
                className="line-clamp-2 min-h-550 hover:text-rose-700"
              >
                {item.title}
              </Link>
            ) : (
              <span className="line-clamp-2">{item.title}</span>
            )}
          </h3>
          <p className="font-designer-14r mt-75 line-clamp-2 break-words text-text-subtle">
            {item.summary}
          </p>
        </div>
        <NewsThumbnail item={item} />
      </div>
      {showCommentaryLine && line && (
        <div
          className="mt-150 rounded-150 bg-background-neutral-subtle px-150 py-125"
          data-testid="news-article-zeroone-line"
        >
          <p className="font-designer-12b text-text-brand">제로원 한 줄</p>
          <p className="font-designer-14r mt-50 line-clamp-2 text-text-default">
            {line}
          </p>
        </div>
      )}
      <div className="font-designer-13b mt-150 flex flex-wrap items-center gap-x-150 border-t border-border-subtle pt-100 text-text-subtle">
        {originalUrl && (
          <a
            href={originalUrl}
            target="_blank"
            rel="noopener noreferrer nofollow ugc"
            className="inline-flex min-h-550 items-center gap-50 text-text-brand hover:underline"
          >
            원문 보기
            <ExternalLink className="size-125" aria-hidden />
          </a>
        )}
        {item.hasDetail && (
          <Link
            href={`/news/${item.newsId}`}
            className="ml-auto inline-flex min-h-550 items-center hover:text-text-default"
          >
            제로원 해설
          </Link>
        )}
      </div>
    </HomeFeedCard>
  );
}
