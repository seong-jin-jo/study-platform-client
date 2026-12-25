'use client';

import { ExternalLink, Heart, MessageCircle, Repeat2 } from 'lucide-react';
import Link from 'next/link';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import HomeFeedCard, {
  formatHomeFeedTime,
} from '@/components/common/cards/home-feed-card';
import { cn } from '@/components/common/ui/(shadcn)/lib/utils';
import Button from '@/components/common/ui/button';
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

function ExternalImage({
  src,
  className,
  alt = '',
}: {
  src: string;
  className: string;
  alt?: string;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    // 외부 CDN 주소라 next/image 허용 목록을 쓰지 않는다(소식 썸네일과 같은 방식).
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={(element) => {
        // 서버 HTML 의 이미지가 하이드레이션보다 먼저 실패하면 onError 가 오지 않는다.
        if (element?.complete && element.naturalWidth === 0) setFailed(true);
      }}
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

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
 * 프로필 사진. 이니셜 원을 늘 그려 두고 사진을 그 위에 얹는다.
 * 주소가 없거나 만료돼 깨지면 사진만 빠지고 이니셜이 남는다.
 */
function SnsAvatar({ post }: { post: NewsSnsPost }) {
  const src = avatarSrc(post.avatarUrl);
  const name = (post.displayName || post.handle).trim();
  return (
    <span
      className="font-designer-16b relative inline-flex size-500 flex-none items-center justify-center overflow-hidden rounded-full bg-background-neutral-subtle text-text-subtle"
      aria-hidden="true"
    >
      {name.charAt(0).toUpperCase()}
      {src && (
        <ExternalImage
          key={src}
          src={src}
          className="absolute inset-0 size-full object-cover"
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
    <span className="inline-flex cursor-default items-center gap-50 select-none">
      {icon}
      <span className="sr-only">{label}</span>
      {formatCount(value)}
    </span>
  );
}

/**
 * X·Threads 글 원문 카드. 우리 커뮤니티 글 카드(HomeFeedCard)와 같은 틀에 원문을 그대로 얹는다.
 * 원문(text)은 고치지 않고 줄바꿈·띄어쓰기를 그대로 보인다. 우리가 쓴 한 줄은 따로 라벨을 달아 둔다.
 */
export function NewsSnsCard({
  post,
  summary,
  detailHref,
  meta,
  className,
  testId = 'news-sns-card',
}: {
  post: NewsSnsPost;
  /** 제로원이 쓴 한 줄 요약. 원문을 대신하지 않는다. */
  summary?: string | null;
  /** 우리 소식 상세 페이지. 없으면 링크를 두지 않는다. */
  detailHref?: string;
  /** 반응 수 줄 끝에 덧붙이는 우리 쪽 정보. */
  meta?: ReactNode;
  className?: string;
  testId?: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const [overflowing, setOverflowing] = useState(false);
  const textRef = useRef<HTMLParagraphElement>(null);
  const postUrl = safeExternalUrl(post.postUrl);
  const image = safeExternalUrl(post.imageUrl);
  const profile = safeExternalUrl(profileUrl(post.platform, post.handle));
  const name = (post.displayName || post.handle).trim();
  const platformName = post.platform === 'X' ? 'X' : 'Threads';
  const one = summary?.trim();
  // 접힌 상태에서 실제로 잘리는지는 화면 폭에서 잰다(글자 수 추정은 폭마다 틀린다).
  const showToggle = expanded || overflowing;

  // biome-ignore lint/correctness/useExhaustiveDependencies: 본문이 바뀌면 접힘 여부를 다시 잰다.
  useEffect(() => {
    const el = textRef.current;
    if (!el || expanded) return;
    const measure = () => setOverflowing(el.scrollHeight > el.clientHeight + 1);
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [expanded, post.text]);

  const identity = (children: ReactNode, className?: string) =>
    profile ? (
      <a
        href={profile}
        target="_blank"
        rel={LINK_REL}
        className={cn('hover:underline', className)}
        data-testid="news-sns-profile-link"
      >
        {children}
      </a>
    ) : (
      <span className={className}>{children}</span>
    );

  return (
    <HomeFeedCard
      className={className}
      data-testid={testId}
      data-sns-platform={post.platform}
      aria-label={`${platformName} 글 ${name}`}
    >
      <header className="flex items-center gap-125">
        {identity(<SnsAvatar post={post} />, 'block size-500 flex-none')}
        <div className="min-w-0 flex-1">
          <p className="font-designer-14b truncate text-text-strong">
            {identity(name)}
          </p>
          <p className="font-designer-13m flex min-w-0 flex-wrap items-center gap-x-75 text-text-subtle">
            {identity(<>@{post.handle}</>, 'truncate')}
            {post.postedAt && (
              <>
                <span aria-hidden>·</span>
                {postUrl ? (
                  <a
                    href={postUrl}
                    target="_blank"
                    rel={LINK_REL}
                    className="flex-none hover:underline"
                    data-testid="news-sns-time-link"
                  >
                    <SnsTime postedAt={post.postedAt} />
                  </a>
                ) : (
                  <SnsTime postedAt={post.postedAt} className="flex-none" />
                )}
              </>
            )}
            {postUrl && (
              <>
                <a
                  href={postUrl}
                  target="_blank"
                  rel={LINK_REL}
                  className="inline-flex flex-none items-center gap-50 text-text-brand"
                  data-testid="news-sns-original-link"
                >
                  원문 보기
                  <ExternalLink className="size-125" aria-hidden />
                </a>
              </>
            )}
          </p>
        </div>
        <span className="flex-none text-text-strong">
          <SnsPlatformLogo platform={post.platform} className="size-250" />
        </span>
      </header>

      <p
        ref={textRef}
        className={cn(
          'font-designer-16r mt-150 break-words whitespace-pre-wrap text-text-default',
          !expanded && 'line-clamp-6',
        )}
        data-testid="news-sns-text"
      >
        {linkifySnsText(post.text, post.platform)}
      </p>
      {showToggle && (
        <Button
          type="button"
          color="secondary"
          size="xsmall"
          className="mt-100 self-start"
          aria-expanded={expanded}
          onClick={() => setExpanded((current) => !current)}
        >
          {expanded ? '접기' : '더보기'}
        </Button>
      )}

      {image && (
        <ExternalImage
          src={image}
          alt={`${name}의 ${platformName} 글에 첨부된 사진`}
          className="mt-150 max-h-5000 w-full rounded-150 border border-border-subtle object-cover"
        />
      )}

      <div className="font-designer-13b mt-200 flex flex-wrap items-center gap-x-150 gap-y-50 border-t border-border-subtle pt-150 text-text-subtle">
        <Reaction
          icon={<Heart className="size-150" aria-hidden />}
          label="좋아요"
          value={post.likeCount}
        />
        <Reaction
          icon={<Repeat2 className="size-150" aria-hidden />}
          label="리포스트"
          value={post.repostCount}
        />
        <Reaction
          icon={<MessageCircle className="size-150" aria-hidden />}
          label="답글"
          value={post.replyCount}
        />
        {meta}
        <span className="ml-auto inline-flex items-center gap-150">
          {detailHref && (
            <Link
              href={detailHref}
              className="inline-flex min-h-550 items-center hover:text-text-default"
            >
              자세히
            </Link>
          )}
        </span>
      </div>

      {one && (
        <div
          className="mt-150 rounded-150 bg-background-neutral-subtle px-150 py-125"
          data-testid="news-sns-zeroone-line"
        >
          <p className="font-designer-12b text-text-brand">제로원 한 줄</p>
          <p className="font-designer-14r mt-50 text-text-default">{one}</p>
        </div>
      )}
    </HomeFeedCard>
  );
}
