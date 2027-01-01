'use client';

import { RotateCw } from 'lucide-react';
import Button from '@/components/common/ui/button';
import { HomeNewsArticleCard } from '@/components/news/home-news-article-card';
import { HomeNewsCounts } from '@/components/news/home-news-counts';
import {
  NewsPickFrame,
  PICK_INNER_CARD_CLASS,
} from '@/components/news/news-pick-frame';
import { NewsSnsCard } from '@/components/news/news-sns-card';
import { resolveNewsSourceLogo } from '@/components/news/news-source-logo';
import { NewsVideoCard } from '@/components/news/news-video-card';
import { parseYoutubeVideoId } from '@/components/news/news-video-id';
import type { HomeNewsItem } from '@/types/news/home-news';

/** 피드 사이의 소식 한 건. 커뮤니티 글 카드와 같은 틀·폭을 쓴다. */
export function HomeNewsFeedItem({ item }: { item: HomeNewsItem }) {
  if (!item.pick) return <HomeNewsCard item={item} />;
  const quoted = Boolean(item.pickComment?.trim());
  return (
    <NewsPickFrame
      comment={item.pickComment}
      href={item.hasDetail ? `/news/${item.newsId}` : undefined}
    >
      <HomeNewsCard
        item={item}
        className={PICK_INNER_CARD_CLASS}
        quoted={quoted}
      />
    </NewsPickFrame>
  );
}

/** 소식 종류(SNS·영상·글)에 맞는 카드. quoted 면 틀이 인용한 해설 자리를 비운다. */
function HomeNewsCard({
  item,
  className,
  quoted = false,
}: {
  item: HomeNewsItem;
  className?: string;
  quoted?: boolean;
}) {
  const detailHref = item.hasDetail ? `/news/${item.newsId}` : undefined;

  if (item.snsPost) {
    return (
      <NewsSnsCard
        post={item.snsPost}
        summary={quoted ? undefined : item.summary}
        className={className}
        detailHref={detailHref}
        meta={
          <>
            {item.sourceType === 'MEMBER_SHARE' && (
              <span>{item.sourceLabel} 공유</span>
            )}
            <HomeNewsCounts item={item} />
          </>
        }
        testId="home-news-sns-item"
      />
    );
  }

  const videoId = parseYoutubeVideoId(item.originalUrl);
  if (videoId) {
    return (
      <NewsVideoCard
        videoId={videoId}
        title={item.title}
        channel={
          item.sourceType === 'MEMBER_SHARE'
            ? `${item.sourceLabel} 공유`
            : item.sourceLabel
        }
        meta={<HomeNewsCounts item={item} />}
        sourceLogoSrc={resolveNewsSourceLogo(item)?.src}
        metaBelowTitle={Boolean(item.pick)}
        publishedAt={item.publishedAt}
        summary={quoted ? undefined : item.summary}
        detailHref={detailHref}
        testId="home-news-video-item"
        className={className}
      />
    );
  }

  return (
    <HomeNewsArticleCard
      item={item}
      className={className}
      showCommentaryLine={!quoted}
    />
  );
}

export function HomeNewsStatus({
  status,
  onRetry,
}: {
  status: 'loading' | 'error';
  onRetry: () => void;
}) {
  if (status === 'loading') {
    return (
      <section
        className="animate-pulse rounded-200 border border-home-card-line bg-white px-225 py-225"
        aria-label="IT 소식 불러오는 중"
        data-testid="home-news-loading"
      >
        <div className="h-250 w-1/3 rounded-100 bg-background-disabled" />
        <div className="mt-150 h-550 w-5/6 rounded-100 bg-background-disabled" />
      </section>
    );
  }

  return (
    <section
      className="rounded-200 border border-home-card-line bg-white p-200 sm:p-300"
      data-testid="home-news-error"
    >
      <h2 className="font-designer-16b text-text-strong">
        소식을 불러오지 못했어요
      </h2>
      <p className="font-designer-14r mt-75 text-text-subtle">
        다른 글은 그대로 읽을 수 있어요. 잠시 뒤 다시 시도해 주세요.
      </p>
      <Button
        type="button"
        color="outlined"
        size="large"
        icon={<RotateCw aria-hidden />}
        className="mt-150 font-designer-13b"
        onClick={onRetry}
      >
        다시 시도
      </Button>
    </section>
  );
}
