'use client';

import { ExternalLink, Heart, MessageCircle, Repeat2 } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { type ReactNode, useEffect, useState } from 'react';
import {
  FEED_REACTION_ITEM_CLASS,
  FEED_REACTIONS_CLASS,
  FeedBody,
  FeedMedia,
  FeedZeroOneLine,
} from '@/components/common/cards/feed-card-parts';
import HomeFeedCard, {
  formatHomeFeedTime,
} from '@/components/common/cards/home-feed-card';
import { cn } from '@/components/common/ui/(shadcn)/lib/utils';
import { SnsPlatformLogo } from '@/components/news/news-sns-platform';
import {
  LINK_REL,
  linkifySnsText,
  profileUrl,
} from '@/components/news/news-sns-text';
import type { NewsSnsPost } from '@/types/news/home-news';
import { safeExternalUrl } from '@/utils/external-url';

const formatCount = (value: number) =>
  new Intl.NumberFormat('ko-KR', { notation: 'compact' }).format(value);

const KST_DATE = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul',
  year: 'numeric',
  month: 'long',
  day: 'numeric',
});
const KST_DATE_TIME = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul',
  dateStyle: 'medium',
  timeStyle: 'short',
});

/** 서버는 시간대가 고정된 절대 날짜를 그리고, 마운트 뒤에 상대 시각으로 바꾼다(서버·브라우저 글자 불일치 방지). */
function SnsTime({
  postedAt,
  className,
}: {
  postedAt: string;
  className?: string;
}) {
  const date = new Date(postedAt);
  const valid = !Number.isNaN(date.getTime());
  const absolute = valid ? KST_DATE.format(date) : '최근';
  const [label, setLabel] = useState(absolute);
  useEffect(() => {
    setLabel(formatHomeFeedTime(postedAt));
  }, [postedAt]);
  return (
    <time
      dateTime={postedAt}
      title={valid ? KST_DATE_TIME.format(date) : undefined}
      className={className}
    >
      {label}
    </time>
  );
}

/** 수집기가 본문에 담아 둔 작은 그림(data:)은 그대로 쓰고, 나머지는 http(s)만 받는다. */
const avatarSrc = (value: string | null) =>
  value && /^data:image\/(jpeg|png|webp);base64,/.test(value)
    ? value
    : safeExternalUrl(value);

/**
 * 네모 프로필 사진(외부 글 표시). 이니셜을 늘 그려 두고 사진을 그 위에 얹는다.
 * 주소가 없거나 만료돼 깨지면 사진만 빠지고 이니셜이 남는다.
 */
function SnsAvatar({ post }: { post: NewsSnsPost }) {
  const src = avatarSrc(post.avatarUrl);
  const [failedSrc, setFailedSrc] = useState<string>();
  const name = (post.displayName || post.handle).trim();
  return (
    <span
      className="font-designer-14b relative inline-flex size-350 flex-none items-center justify-center overflow-hidden rounded-75 border border-border-subtle bg-background-neutral-subtle text-text-subtle"
      aria-hidden="true"
    >
      {name.charAt(0).toUpperCase()}
      {src && src !== failedSrc && (
        <Image
          ref={(element) => {
            // 서버 HTML 의 이미지가 하이드레이션보다 먼저 실패하면 onError 가 오지 않는다.
            if (element?.complete && element.naturalWidth === 0) {
              setFailedSrc(src);
            }
          }}
          src={src}
          alt=""
          fill
          sizes="28px"
          unoptimized
          referrerPolicy="no-referrer"
          onError={() => setFailedSrc(src)}
          className="object-cover"
        />
      )}
    </span>
  );
}

function Reaction({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: number;
}) {
  if (value <= 0) return null;
  return (
    <span
      className={cn(FEED_REACTION_ITEM_CLASS, 'cursor-default select-none')}
    >
      {icon}
      <span className="sr-only">{label}</span>
      {formatCount(value)}
    </span>
  );
}

/**
 * X·Threads 글 원문 카드. 우리 커뮤니티 글 카드(HomeFeedCard)와 같은 틀을 쓰되
 * 네모 프로필·원문 도메인으로 밖에서 온 글임을 알린다.
 * 원문(text)은 고치지 않고 줄바꿈·띄어쓰기를 그대로 보인다. 우리가 쓴 한 줄은 따로 라벨을 달아 둔다.
 */
export function NewsSnsCard({
  post,
  summary,
  detailHref,
  meta,
  fullText = false,
  className,
  testId = 'news-sns-card',
}: {
  post: NewsSnsPost;
  /** 제로원이 쓴 한 줄 요약. 원문을 대신하지 않는다. */
  summary?: string | null;
  /** 우리 소식 상세 페이지. 없으면 본문이 원문 글로 간다. */
  detailHref?: string;
  /** 반응 수 줄 끝에 덧붙이는 우리 쪽 정보. */
  meta?: ReactNode;
  /** 상세 화면. 본문을 자르지 않고 URL·멘션·해시태그에 링크를 입힌다. */
  fullText?: boolean;
  className?: string;
  testId?: string;
}) {
  const postUrl = safeExternalUrl(post.postUrl);
  const image = safeExternalUrl(post.imageUrl);
  const profile = safeExternalUrl(profileUrl(post.platform, post.handle));
  const name = (post.displayName || post.handle).trim();
  const platformName = post.platform === 'X' ? 'X' : 'Threads';
  const domain = post.platform === 'X' ? 'x.com' : 'threads.com';
  const one = summary?.trim();
  const bodyHref = fullText ? undefined : (detailHref ?? postUrl);

  const identity = (
    <>
      <SnsAvatar post={post} />
      <span className="min-w-0">
        <span className="font-designer-14b block truncate text-text-strong">
          {name}
        </span>
        <span className="font-designer-13m block truncate text-text-subtle">
          {domain}/@{post.handle}
        </span>
      </span>
    </>
  );
  const identityClass = 'flex min-h-550 min-w-0 flex-1 items-center gap-100';
  const media = image && (
    <FeedMedia src={image} alt={`${name}의 ${platformName} 글에 첨부된 사진`} />
  );

  return (
    <HomeFeedCard
      className={className}
      data-testid={testId}
      data-sns-platform={post.platform}
      aria-label={`${platformName} 글 ${name}`}
    >
      <header className="flex items-center gap-100">
        {profile ? (
          <a
            href={profile}
            target="_blank"
            rel={LINK_REL}
            className={cn(identityClass, 'hover:underline')}
            data-testid="news-sns-profile-link"
          >
            {identity}
          </a>
        ) : (
          <span className={identityClass}>{identity}</span>
        )}
        {post.postedAt &&
          (postUrl ? (
            <a
              href={postUrl}
              target="_blank"
              rel={LINK_REL}
              className="font-designer-13m inline-flex min-h-550 min-w-550 flex-none items-center justify-end text-text-subtle hover:underline"
              data-testid="news-sns-time-link"
            >
              <SnsTime postedAt={post.postedAt} />
            </a>
          ) : (
            <SnsTime
              postedAt={post.postedAt}
              className="font-designer-13m flex-none text-text-subtle"
            />
          ))}
        <span className="flex-none text-text-strong">
          <SnsPlatformLogo platform={post.platform} className="size-250" />
        </span>
      </header>

      <div className="mt-100">
        <FeedBody
          text={fullText ? linkifySnsText(post.text, post.platform) : post.text}
          href={bodyHref}
          external={!detailHref}
          testId="news-sns-text"
        />
      </div>

      {media &&
        (bodyHref && detailHref ? (
          <Link
            href={detailHref}
            className="mt-150 block empty:hidden"
            // 본문 링크와 같은 곳이라 키보드와 화면 낭독에서는 건너뛴다.
            tabIndex={-1}
            aria-hidden="true"
          >
            {media}
          </Link>
        ) : (
          <div className="mt-150 empty:hidden">{media}</div>
        ))}

      <div className={FEED_REACTIONS_CLASS}>
        <Reaction
          icon={<Heart className="size-200" aria-hidden />}
          label="좋아요"
          value={post.likeCount}
        />
        <Reaction
          icon={<Repeat2 className="size-200" aria-hidden />}
          label="리포스트"
          value={post.repostCount}
        />
        <Reaction
          icon={<MessageCircle className="size-200" aria-hidden />}
          label="답글"
          value={post.replyCount}
        />
        {meta}
        {postUrl && (
          <a
            href={postUrl}
            target="_blank"
            rel={LINK_REL}
            className={cn(
              FEED_REACTION_ITEM_CLASS,
              'ml-auto text-text-brand hover:underline',
            )}
            data-testid="news-sns-original-link"
          >
            {platformName}에서 보기
            <ExternalLink className="size-150" aria-hidden />
          </a>
        )}
      </div>

      {one && (
        <FeedZeroOneLine
          text={one}
          href={fullText ? undefined : detailHref}
          testId="news-sns-zeroone-line"
        />
      )}
    </HomeFeedCard>
  );
}
