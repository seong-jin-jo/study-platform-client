'use client';

import {
  ArrowUp,
  BadgeCheck,
  ExternalLink,
  MessageCircle,
  Newspaper,
  RotateCw,
} from 'lucide-react';
import Image from 'next/image';
import { useMemo, useState } from 'react';
import { formatHomeFeedTime } from '@/components/common/cards/home-feed-card';
import Button from '@/components/common/ui/button';
import type { HomeNewsSlotState } from '@/components/news/compose-home-feed-slots';
import { resolveNewsSourceLogo } from '@/components/news/news-source-logo';
import type {
  HomeNewsBundle,
  HomeNewsContent,
  HomeNewsItem,
} from '@/types/news/home-news';

function safeExternalUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:'
      ? url.toString()
      : undefined;
  } catch {
    return undefined;
  }
}

function orderBundleItems(bundle: HomeNewsBundle) {
  if (bundle.featuredNewsId === null) return bundle.items;
  const featured = bundle.items.find(
    (item) => item.newsId === bundle.featuredNewsId,
  );
  if (!featured) return bundle.items;
  return [featured, ...bundle.items.filter((item) => item !== featured)];
}

function NewsItemRow({
  item,
  featured,
  featuredHeading,
}: {
  item: HomeNewsItem;
  featured: boolean;
  featuredHeading?: string;
}) {
  const href = safeExternalUrl(item.originalUrl);
  const logo = resolveNewsSourceLogo(item);
  const title = (
    <>
      {item.title}
      {href && (
        <ExternalLink
          aria-hidden
          className="ml-50 inline size-150 align-text-bottom text-text-disabled-strong"
        />
      )}
    </>
  );

  return (
    <article
      className="flex gap-150 border-t border-border-subtle py-175 first:border-t-0"
      data-testid="home-news-item"
    >
      <div
        role="img"
        aria-label={`도움됨 ${item.helpfulCount}`}
        className="font-designer-13b flex min-h-550 min-w-550 shrink-0 flex-col items-center justify-center self-start rounded-150 border border-border-subtle text-text-subtle"
        data-testid="home-news-vote"
      >
        <ArrowUp aria-hidden className="size-200" />
        <span aria-hidden>{item.helpfulCount}</span>
      </div>
      <div className="min-w-0 flex-1">
        {featured && featuredHeading && (
          <p className="font-designer-13b mb-75 text-rose-700">
            {featuredHeading}
          </p>
        )}
        {href ? (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer nofollow ugc"
            className={
              featured
                ? 'font-designer-18b min-h-550 line-clamp-2 text-text-strong hover:text-rose-700'
                : 'font-designer-16b min-h-550 line-clamp-2 text-text-strong hover:text-rose-700'
            }
          >
            {title}
          </a>
        ) : (
          <p
            className={
              featured
                ? 'font-designer-18b line-clamp-2 text-text-strong'
                : 'font-designer-16b line-clamp-2 text-text-strong'
            }
          >
            {title}
          </p>
        )}
        <p
          className={
            featured
              ? 'font-designer-15r mt-50 line-clamp-2 text-text-default'
              : 'font-designer-14r mt-50 line-clamp-2 text-text-subtle'
          }
        >
          {item.summary}
        </p>
        <p className="font-designer-13m mt-75 flex flex-wrap items-center gap-x-100 gap-y-50 text-text-subtle">
          <span>{logo ? item.sourceLabel : item.domain}</span>
          {item.sourceType === 'OPS_PICK' ? (
            <span
              className="inline-flex items-center gap-25 text-rose-700"
              data-testid="home-news-curated"
            >
              <BadgeCheck aria-hidden className="size-150" />
              제로원이 고른 소식
            </span>
          ) : (
            <span>
              {item.sourceType === 'MEMBER_SHARE'
                ? `${item.sourceLabel} 공유`
                : item.sourceLabel}
            </span>
          )}
          <span>{formatHomeFeedTime(item.publishedAt)}</span>
          <span className="inline-flex items-center gap-25">
            <MessageCircle
              aria-hidden
              className="size-150"
              data-testid="home-news-comment-icon"
            />
            의견 {item.commentCount}
          </span>
        </p>
      </div>
      {logo && (
        <Image
          src={logo.src}
          alt={`${logo.name} 로고`}
          width={48}
          height={48}
          className="size-600 shrink-0 self-start rounded-150 border border-border-subtle object-cover"
          data-testid="home-news-source-logo"
        />
      )}
    </article>
  );
}

export function HomeNewsBundleCard({
  bundle,
  more,
  showMore,
}: {
  bundle: HomeNewsBundle;
  more: HomeNewsContent['more'];
  showMore: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const items = useMemo(() => orderBundleItems(bundle), [bundle]);
  const featuredNewsId = bundle.featuredNewsId;
  const moreCount = more.items.length;

  return (
    <section
      className="rounded-200 border border-home-card-line bg-white px-200 py-150 sm:px-300"
      aria-labelledby={`home-news-heading-${bundle.bundleIndex}`}
      data-testid="home-news-bundle"
    >
      <div className="flex min-h-550 items-center gap-75">
        <Newspaper aria-hidden className="size-250 text-text-default" />
        <h2
          id={`home-news-heading-${bundle.bundleIndex}`}
          className="font-designer-18b text-text-strong"
        >
          오늘 들어온 IT 소식
        </h2>
      </div>
      <div>
        {items.map((item) => (
          <NewsItemRow
            key={item.newsId}
            item={item}
            featured={item.newsId === featuredNewsId}
            featuredHeading={bundle.featuredHeading ?? undefined}
          />
        ))}
        {showMore &&
          expanded &&
          more.items.map((item) => (
            <NewsItemRow key={item.newsId} item={item} featured={false} />
          ))}
      </div>
      {showMore && moreCount > 0 && (
        <div className="border-t border-border-subtle pt-100 text-right">
          <Button
            type="button"
            color="outlined"
            size="small"
            className="ml-auto min-h-550"
            aria-expanded={expanded}
            onClick={() => setExpanded((current) => !current)}
          >
            {expanded ? '소식 접기' : `소식 ${moreCount}개 더 보기`}
          </Button>
        </div>
      )}
    </section>
  );
}

export function HomeNewsLoading() {
  return (
    <section
      className="animate-pulse rounded-200 border border-home-card-line bg-white px-200 py-200 sm:px-300"
      aria-label="IT 소식 불러오는 중"
      data-testid="home-news-loading"
    >
      <div className="h-250 w-1/3 rounded-100 bg-background-disabled" />
      <div className="mt-200 h-200 w-full rounded-100 bg-background-disabled" />
      <div className="mt-100 h-200 w-3/4 rounded-100 bg-background-disabled" />
      <div className="mt-200 h-200 w-5/6 rounded-100 bg-background-disabled" />
    </section>
  );
}

export function HomeNewsError({ onRetry }: { onRetry: () => void }) {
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

export function HomeNewsEmpty() {
  return (
    <section
      className="rounded-200 border border-home-card-line bg-white p-200 sm:p-300"
      data-testid="home-news-empty"
    >
      <h2 className="font-designer-16b text-text-strong">아직 없어요</h2>
      <p className="font-designer-14r mt-75 text-text-subtle">
        새 IT 소식이 들어오면 이 자리에서 바로 볼 수 있어요.
      </p>
    </section>
  );
}

export function HomeNewsSlot({
  state,
  content,
  bundleIndex,
  showMore,
  onRetry,
}: {
  state: HomeNewsSlotState;
  content?: HomeNewsContent;
  bundleIndex: number;
  showMore: boolean;
  onRetry: () => void;
}) {
  if (state === 'loading') return <HomeNewsLoading />;
  if (state === 'error') return <HomeNewsError onRetry={onRetry} />;
  if (state === 'empty') return <HomeNewsEmpty />;

  const bundle = content?.bundles[bundleIndex];
  if (!bundle || !content) return null;

  return (
    <HomeNewsBundleCard
      bundle={bundle}
      more={content.more}
      showMore={showMore}
    />
  );
}
