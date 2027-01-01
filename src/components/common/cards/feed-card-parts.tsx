'use client';

import { ExternalLink } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { cn } from '@/components/common/ui/(shadcn)/lib/utils';

/** 피드 카드 아래 반응 줄. 회원 글·외부 소식이 같은 모양을 쓴다. */
export const FEED_REACTIONS_CLASS =
  'font-designer-14b mt-150 flex flex-wrap items-center gap-x-100 border-t border-border-subtle pt-50 text-text-subtle';

export const FEED_REACTION_ITEM_CLASS =
  'inline-flex min-h-550 min-w-550 items-center justify-center gap-50';

const CLAMP = {
  2: 'line-clamp-2',
  3: 'line-clamp-3',
  4: 'line-clamp-4',
  6: 'line-clamp-6',
} as const;

const MORE_TONE = {
  default: 'to-background-default',
  rose: 'to-background-accent-rose-subtle',
  neutral: 'to-background-neutral-subtle',
} as const;

/** 우리 화면은 next/link, 밖으로 나가는 주소는 새 창. */
function FeedAnchor({
  href,
  external = false,
  children,
  ...props
}: {
  href: string;
  external?: boolean;
  children: ReactNode;
  className?: string;
  'aria-label'?: string;
  'data-testid'?: string;
}) {
  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer nofollow ugc"
        {...props}
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={href} {...props}>
      {children}
    </Link>
  );
}

/**
 * 피드 본문. 정한 줄 수에서 자르고 잘렸을 때만 끝에 "… 더 보기"를 붙인다.
 * 본문 전체가 글 상세로 가는 링크다. 갈 곳(href)이 없으면 자르지 않고 다 보인다.
 */
export function FeedBody({
  text,
  href,
  external,
  lines = 4,
  tone = 'default',
  textClassName = 'font-designer-16r text-text-default',
  className,
  cutByServer = false,
  testId,
}: {
  text: ReactNode;
  href?: string;
  external?: boolean;
  lines?: keyof typeof CLAMP;
  tone?: keyof typeof MORE_TONE;
  textClassName?: string;
  className?: string;
  /** 서버가 이미 뒤를 잘라 보낸 본문이면 화면에 다 들어가도 "더 보기"를 둔다. */
  cutByServer?: boolean;
  testId?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [overflowing, setOverflowing] = useState(false);

  // 잘리는지는 화면 폭에서 잰다(글자 수 추정은 폭마다 틀린다).
  // biome-ignore lint/correctness/useExhaustiveDependencies: 본문이 바뀌면 다시 잰다.
  useEffect(() => {
    const element = ref.current;
    if (!element || !href) return;
    const measure = () =>
      setOverflowing(element.scrollHeight > element.clientHeight + 1);
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [href, text, lines]);

  const body = (
    <span
      ref={ref}
      className={cn(
        'block wrap-break-word break-keep whitespace-pre-wrap',
        textClassName,
        href && CLAMP[lines],
      )}
      data-testid={testId}
    >
      {text}
    </span>
  );

  if (!href) return <div className={className}>{body}</div>;

  return (
    <FeedAnchor
      href={href}
      external={external}
      className={cn('relative block min-h-550', className)}
      data-testid="feed-body-link"
    >
      {body}
      {(overflowing || cutByServer) && (
        <span
          className={cn(
            'font-designer-16b absolute right-0 bottom-0 bg-linear-to-r from-transparent to-25% pl-300 text-text-subtle',
            MORE_TONE[tone],
          )}
          data-testid="feed-body-more"
        >
          … <span className="text-text-brand-strong">더 보기</span>
          {external && <span className="sr-only"> 새 창</span>}
        </span>
      )}
    </FeedAnchor>
  );
}

/**
 * 카드 폭을 가득 채우는 그림. 화면 가까이 왔을 때 받고(lazy), 깨지면 자리째 사라진다.
 * 서버가 그림 크기를 주지 않으므로 틀은 16:9 로 고정하고 안에 맞춘다(받은 뒤 높이가 안 바뀌고 잘리지 않는다).
 * 외부 CDN 주소라 unoptimized 를 쓴다(허용 목록에 없는 주소가 화면을 깨지 않게).
 */
export function FeedMedia({
  src,
  alt = '',
  className,
}: {
  src: string;
  alt?: string;
  className?: string;
}) {
  const [failedSrc, setFailedSrc] = useState<string>();
  if (failedSrc === src) return null;

  const fail = () => setFailedSrc(src);

  return (
    <Image
      ref={(element) => {
        // 서버 HTML 의 그림이 하이드레이션보다 먼저 깨지면 onError 가 오지 않는다.
        if (element?.complete && element.naturalWidth === 0) fail();
      }}
      src={src}
      alt={alt}
      width={1200}
      height={675}
      sizes="(min-width: 1024px) 800px, 100vw"
      loading="lazy"
      unoptimized
      referrerPolicy="no-referrer"
      onError={fail}
      className={cn(
        'aspect-video h-auto w-full rounded-150 bg-background-neutral-subtle object-contain',
        className,
      )}
      data-testid="feed-media"
    />
  );
}

/** 외부에서 가져온 소식의 머리. 네모 로고와 출처·원문 도메인으로 회원 글과 구분한다. */
export function FeedSourceHeader({
  logoSrc,
  name,
  meta,
  nameTestId,
  children,
}: {
  logoSrc?: string;
  name: string;
  meta: ReactNode;
  nameTestId?: string;
  /** 오른쪽 끝에 두는 것. */
  children?: ReactNode;
}) {
  return (
    <header className="flex items-center gap-100">
      <span
        className="font-designer-14b relative inline-flex size-350 flex-none items-center justify-center overflow-hidden rounded-75 border border-border-subtle bg-background-neutral-subtle text-text-subtle"
        aria-hidden="true"
      >
        {name.trim().charAt(0).toUpperCase()}
        {logoSrc && (
          <Image
            src={logoSrc}
            alt=""
            fill
            sizes="28px"
            unoptimized
            className="object-cover"
            data-testid="home-news-source-logo"
          />
        )}
      </span>
      <div className="min-w-0 flex-1">
        <p
          className="font-designer-14b truncate text-text-strong"
          data-testid={nameTestId}
        >
          <b>{name}</b>
        </p>
        <p className="font-designer-13m flex flex-wrap items-center gap-x-75 text-text-subtle">
          {meta}
        </p>
      </div>
      {children}
    </header>
  );
}

/** 원문 링크 상자. 그림이 있으면 크게 위에, 아래에 제목과 도메인. */
export function FeedLinkBox({
  href,
  title,
  domain,
  imageSrc,
}: {
  href?: string;
  title: string;
  domain: string;
  imageSrc?: string;
}) {
  const inner = (
    <>
      {imageSrc && <FeedMedia src={imageSrc} className="rounded-none" />}
      <span className="block px-150 py-125">
        <span className="font-designer-15b line-clamp-2 wrap-break-word text-text-strong">
          {title}
        </span>
        <span className="font-designer-13m mt-50 flex items-center gap-50 text-text-subtle">
          {href && <ExternalLink className="size-150" aria-hidden />}
          {domain}
        </span>
      </span>
    </>
  );
  const box =
    'mt-150 block min-h-550 overflow-hidden rounded-150 border border-border-default';

  // 제목(h3) 안에 놓이므로 div 를 쓰지 않는다.
  if (!href) return <span className={box}>{inner}</span>;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer nofollow ugc"
      aria-label={`원문 보기: ${title}`}
      className={cn(box, 'hover:bg-background-alternative active:opacity-70')}
      data-testid="feed-link-box"
    >
      {inner}
    </a>
  );
}

/** 우리가 붙인 해설 한 줄. 원문 글자와 섞이지 않게 상자로 나눈다. */
export function FeedZeroOneLine({
  text,
  href,
  testId,
}: {
  text: string;
  href?: string;
  testId?: string;
}) {
  return (
    <div
      className="mt-150 rounded-150 bg-background-neutral-subtle px-150 py-125"
      data-testid={testId}
    >
      <p className="font-designer-13b text-text-brand">제로원 한 줄</p>
      <FeedBody
        text={text}
        href={href}
        lines={2}
        tone="neutral"
        className="mt-50"
      />
    </div>
  );
}
