'use client';

import { ArrowUp, MessageCircle } from 'lucide-react';
import Link from 'next/link';
import {
  FEED_REACTION_ITEM_CLASS,
  FEED_REACTIONS_CLASS,
  FeedBody,
  FeedLinkBox,
  FeedSourceHeader,
} from '@/components/common/cards/feed-card-parts';
import HomeFeedCard, {
  formatHomeFeedTime,
} from '@/components/common/cards/home-feed-card';
import { cn } from '@/components/common/ui/(shadcn)/lib/utils';
import { resolveNewsSourceLogo } from '@/components/news/news-source-logo';
import { useNewsCommentaryLine } from '@/hooks/queries/news/use-news-commentary-line';
import type { HomeNewsItem } from '@/types/news/home-news';
import { safeExternalUrl } from '@/utils/external-url';

/**
 * 외부 기술블로그·기사 소식 한 건. 저작권상 제목·짧은 요약·우리 해설 한 줄·원문 링크만 둔다.
 * 본문(해설, 없으면 요약)은 우리 소식 상세로, 아래 링크 상자는 원문으로 간다.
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
  const domain = item.domain.replace(/^www\./, '');
  const detailHref = item.hasDetail ? `/news/${item.newsId}` : undefined;
  const body = (showCommentaryLine && line) || item.summary;

  return (
    <HomeFeedCard
      className={className}
      data-testid="home-news-item"
      data-news-layout="article"
    >
      <FeedSourceHeader
        logoSrc={resolveNewsSourceLogo(item)?.src}
        name={source}
        meta={
          <>
            <span>{domain}</span>
            <span aria-hidden>·</span>
            <span>{formatHomeFeedTime(item.publishedAt)}</span>
          </>
        }
      />
      <div className="mt-100">
        <FeedBody
          text={body}
          href={detailHref ?? originalUrl}
          external={!detailHref}
          testId="news-article-body"
        />
      </div>
      <h3>
        <FeedLinkBox
          href={originalUrl}
          title={item.title}
          domain={domain}
          imageSrc={safeExternalUrl(item.imageUrl)}
        />
      </h3>
      <div className={FEED_REACTIONS_CLASS}>
        {item.helpfulCount > 0 && (
          <span className={FEED_REACTION_ITEM_CLASS}>
            <ArrowUp className="size-200 text-icon-brand" aria-hidden />
            도움됨 {item.helpfulCount}
          </span>
        )}
        {detailHref && (
          <Link
            href={detailHref}
            className={cn(FEED_REACTION_ITEM_CLASS, 'hover:text-text-default')}
          >
            <MessageCircle className="size-200" aria-hidden />
            의견{item.commentCount > 0 ? ` ${item.commentCount}` : ''}
          </Link>
        )}
      </div>
    </HomeFeedCard>
  );
}
