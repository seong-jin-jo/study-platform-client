'use client';

import { ExternalLink, RotateCw } from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { formatHomeFeedTime } from '@/components/common/cards/home-feed-card';
import Button from '@/components/common/ui/button';
import type { HomeNewsSlotState } from '@/components/news/compose-home-feed-slots';
import { NewsSnsCard } from '@/components/news/news-sns-card';
import {
  NewsLeadImage,
  NewsSourceMark,
  NewsThumbnail,
} from '@/components/news/news-thumbnail';
import { NewsVideoCard } from '@/components/news/news-video-card';
import { parseYoutubeVideoId } from '@/components/news/news-video-id';
import type {
  HomeNewsBundle,
  HomeNewsContent,
  HomeNewsItem,
} from '@/types/news/home-news';
import { safeExternalUrl } from '@/utils/external-url';

function orderBundleItems(bundle: HomeNewsBundle) {
  if (bundle.featuredNewsId === null) return bundle.items;
  const featured = bundle.items.find(
    (item) => item.newsId === bundle.featuredNewsId,
  );
  if (!featured) return bundle.items;
  return [featured, ...bundle.items.filter((item) => item !== featured)];
}

function NewsTitle({
  item,
  className,
}: {
  item: HomeNewsItem;
  className: string;
}) {
  // 소식 페이지가 있는 백엔드면 우리 페이지로, 없으면 원문으로 보낸다.
  // after: 로 사진까지 같은 링크로 덮어, 누를 곳은 넓히고 링크는 하나로 둔다.
  const linkClass = `${className} hover:text-rose-700 after:absolute after:inset-0`;
  if (item.hasDetail) {
    return (
      <Link href={`/news/${item.newsId}`} className={linkClass}>
        {item.title}
      </Link>
    );
  }

  const href = safeExternalUrl(item.originalUrl);
  if (!href) return <p className={className}>{item.title}</p>;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer nofollow ugc"
      className={linkClass}
    >
      {item.title}
      <ExternalLink
        aria-hidden
        className="ml-50 inline size-150 align-text-bottom text-text-disabled-strong"
      />
    </a>
  );
}

function NewsMeta({ item }: { item: HomeNewsItem }) {
  const source =
    item.sourceType === 'MEMBER_SHARE'
      ? `${item.sourceLabel} 공유`
      : item.sourceLabel;

  return (
    <p className="font-designer-13m mt-75 flex flex-wrap items-center gap-x-100 gap-y-50 text-text-subtle">
      <span className="inline-flex items-center gap-75">
        <NewsSourceMark item={item} />
        {source}
      </span>
      <span>{formatHomeFeedTime(item.publishedAt)}</span>
      {item.helpfulCount > 0 && <span>도움됨 {item.helpfulCount}</span>}
      {item.commentCount > 0 && <span>의견 {item.commentCount}</span>}
    </p>
  );
}

function MostHelpfulLabel() {
  return (
    <p className="font-designer-13b mb-75 text-rose-700">가장 도움된 소식</p>
  );
}

const CARD_FOCUS =
  'rounded-150 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-rose-700';

function NewsLead({
  item,
  imageSrc,
  mostHelpful,
  onImageFail,
}: {
  item: HomeNewsItem;
  imageSrc: string;
  mostHelpful: boolean;
  onImageFail: () => void;
}) {
  return (
    <article
      className={`relative ${CARD_FOCUS}`}
      data-testid="home-news-item"
      data-news-layout="lead"
    >
      <NewsLeadImage src={imageSrc} onFail={onImageFail} />
      <div className="mt-150">
        {mostHelpful && <MostHelpfulLabel />}
        <NewsTitle
          item={item}
          className="font-designer-18b line-clamp-2 min-h-550 text-text-strong"
        />
        <NewsMeta item={item} />
      </div>
    </article>
  );
}

function NewsRow({
  item,
  mostHelpful = false,
}: {
  item: HomeNewsItem;
  mostHelpful?: boolean;
}) {
  if (item.snsPost) {
    // X·Threads 글은 우리 소식 줄 대신 원문 카드로 보인다(회장 12-22).
    return (
      <div className="border-t border-border-subtle py-200 first:border-t-0 first:pt-0 last:pb-0">
        {mostHelpful && <MostHelpfulLabel />}
        <NewsTitle item={item} className="sr-only" />
        <NewsSnsCard
          post={item.snsPost}
          summary={item.summary}
          detailHref={item.hasDetail ? `/news/${item.newsId}` : undefined}
          testId="home-news-sns-item"
          className="rounded-150 border border-home-card-line px-175 py-175 sm:rounded-150 lg:px-200 lg:py-200"
        />
        <NewsMeta item={item} />
      </div>
    );
  }
  const videoId = parseYoutubeVideoId(item.originalUrl);
  if (videoId) {
    // 유튜브 영상 소식은 우리 소식 줄 대신 영상 카드로 보인다(회장 12-23).
    return (
      <div className="border-t border-border-subtle py-200 first:border-t-0 first:pt-0 last:pb-0">
        {mostHelpful && <MostHelpfulLabel />}
        <NewsVideoCard
          videoId={videoId}
          title={item.title}
          summary={item.summary}
          detailHref={item.hasDetail ? `/news/${item.newsId}` : undefined}
          testId="home-news-video-item"
          className="rounded-150 border border-home-card-line px-175 py-175 sm:rounded-150 lg:px-200 lg:py-200"
        />
        <NewsMeta item={item} />
      </div>
    );
  }
  return (
    <div className="border-t border-border-subtle py-200 first:border-t-0 first:pt-0 last:pb-0">
      <article
        className={`relative flex gap-175 ${CARD_FOCUS}`}
        data-testid="home-news-item"
        data-news-layout="row"
      >
        <div className="min-w-0 flex-1">
          {mostHelpful && <MostHelpfulLabel />}
          <NewsTitle
            item={item}
            className="font-designer-16b line-clamp-2 min-h-550 text-text-strong"
          />
          <NewsMeta item={item} />
        </div>
        <NewsThumbnail item={item} />
      </article>
    </div>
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
  const [failedLeadSrc, setFailedLeadSrc] = useState<string>();
  const items = useMemo(() => orderBundleItems(bundle), [bundle]);
  const [lead, ...rest] = items;
  if (!lead) return null;

  const hasNewsPage = items.some((item) => item.hasDetail);
  // 소식 페이지가 있으면 "모두 보기"로 가므로 펼치기 버튼은 두지 않는다.
  const hasMoreButton = showMore && !hasNewsPage && more.items.length > 0;
  const leadSrc =
    lead.snsPost || parseYoutubeVideoId(lead.originalUrl)
      ? undefined
      : safeExternalUrl(lead.imageUrl);
  // 사진이 없거나 깨진 첫 소식은 큰 빈 칸 대신 나머지와 같은 줄로 보인다.
  const leadImage = leadSrc === failedLeadSrc ? undefined : leadSrc;
  const rows = [
    ...(leadImage ? rest : items),
    ...(hasMoreButton && expanded ? more.items : []),
  ];
  const mostHelpful =
    bundle.bundleIndex === 0 &&
    lead.newsId === bundle.featuredNewsId &&
    lead.helpfulCount > 0 &&
    rest.every((item) => item.helpfulCount <= lead.helpfulCount);

  return (
    <section
      className="rounded-200 border border-home-card-line bg-white px-200 pt-100 pb-200 sm:px-300"
      aria-labelledby={`home-news-heading-${bundle.bundleIndex}`}
      data-testid="home-news-bundle"
    >
      <div className="mb-50 flex min-h-550 items-center justify-between gap-100">
        <h2
          id={`home-news-heading-${bundle.bundleIndex}`}
          className="font-designer-18b text-text-strong"
        >
          최근 IT 소식
        </h2>
        {hasNewsPage && (
          <Link
            href="/news"
            aria-label="IT 소식 모두 보기"
            className="font-designer-14m inline-flex min-h-550 items-center text-text-subtle hover:text-rose-700"
          >
            모두 보기
          </Link>
        )}
      </div>
      <div
        className={
          leadImage && rows.length > 0
            ? 'grid gap-200 lg:grid-cols-2 lg:gap-300'
            : ''
        }
      >
        {leadImage && (
          <NewsLead
            item={lead}
            imageSrc={leadImage}
            mostHelpful={mostHelpful}
            onImageFail={() => setFailedLeadSrc(leadImage)}
          />
        )}
        {rows.length > 0 && (
          <div
            className={
              leadImage
                ? 'border-t border-border-subtle pt-200 lg:border-t-0 lg:pt-0'
                : ''
            }
          >
            {rows.map((item) => (
              <NewsRow
                key={item.newsId}
                item={item}
                mostHelpful={mostHelpful && item === lead}
              />
            ))}
          </div>
        )}
      </div>
      {hasMoreButton && (
        <Button
          type="button"
          color="outlined"
          size="small"
          className="mt-150 min-h-550 w-full"
          aria-expanded={expanded}
          onClick={() => setExpanded((current) => !current)}
        >
          {expanded ? '소식 접기' : `소식 ${more.items.length}개 더 보기`}
        </Button>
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
      <div className="mt-150 grid gap-200 lg:grid-cols-2 lg:gap-300">
        <div>
          <div className="aspect-[1200/630] w-full rounded-150 bg-background-disabled" />
          <div className="mt-150 h-550 w-5/6 rounded-100 bg-background-disabled" />
        </div>
        <div className="space-y-400">
          {[0, 1].map((row) => (
            <div key={row} className="flex gap-175">
              <div className="h-550 flex-1 rounded-100 bg-background-disabled" />
              <div className="aspect-[4/3] w-1400 rounded-150 bg-background-disabled" />
            </div>
          ))}
        </div>
      </div>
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
