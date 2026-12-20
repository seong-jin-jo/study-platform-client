'use client';

import Image from 'next/image';
import { useState } from 'react';
import { cn } from '@/components/common/ui/(shadcn)/lib/utils';
import { resolveNewsSourceLogo } from '@/components/news/news-source-logo';
import type { HomeNewsItem } from '@/types/news/home-news';
import { safeExternalUrl } from '@/utils/external-url';

type NewsImageSource = Pick<
  HomeNewsItem,
  'domain' | 'sourceLabel' | 'originalUrl' | 'imageUrl'
>;

/**
 * 원문 글의 대표 이미지. 출처가 늘 때마다 next/image 허용 목록을 고쳐 배포해야 하고,
 * 목록에 없는 주소는 렌더 중 예외로 홈 전체를 깨뜨리므로 일반 img 를 쓴다.
 */
function ExternalNewsImage({
  src,
  alt = '',
  width,
  height,
  className,
  eager = false,
  onFail,
}: {
  src: string;
  alt?: string;
  width: number;
  height: number;
  className: string;
  eager?: boolean;
  onFail: () => void;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={(element) => {
        // 서버 HTML 의 이미지가 하이드레이션보다 먼저 실패하면 onError 가 오지 않는다.
        if (element?.complete && element.naturalWidth === 0) onFail();
      }}
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={onFail}
      className={className}
      data-testid="news-image"
    />
  );
}

/** 출처 이름 앞의 작은 로고. 사진 위에는 겹치지 않는다. */
export function NewsSourceMark({ item }: { item: NewsImageSource }) {
  const logo = resolveNewsSourceLogo(item);
  if (!logo) return null;

  return (
    <Image
      src={logo.src}
      alt=""
      width={20}
      height={20}
      className="size-250 shrink-0 rounded-50 object-cover"
      data-testid="home-news-source-logo"
    />
  );
}

/**
 * 목록 오른쪽 사진. 글 이미지가 없거나 깨지면 같은 자리를 출처 로고로 채우고,
 * 로고도 없으면 자리를 비운다.
 */
export function NewsThumbnail({ item }: { item: NewsImageSource }) {
  const [failedSrc, setFailedSrc] = useState<string>();
  const imageSrc = safeExternalUrl(item.imageUrl);
  const logo = resolveNewsSourceLogo(item);
  const frame =
    'block aspect-[4/3] w-1400 shrink-0 self-start overflow-hidden rounded-150 border border-border-subtle';

  if (imageSrc !== undefined && imageSrc !== failedSrc) {
    return (
      <ExternalNewsImage
        src={imageSrc}
        width={112}
        height={84}
        onFail={() => setFailedSrc(imageSrc)}
        className={cn(frame, 'object-cover')}
      />
    );
  }
  if (!logo) return null;

  return (
    <span className={cn(frame, 'flex items-center justify-center bg-gray-50')}>
      <Image
        src={logo.src}
        alt={`${logo.name} 로고`}
        width={48}
        height={48}
        className="size-600 rounded-100 object-cover"
        data-testid="news-image-fallback"
      />
    </span>
  );
}

/** 홈 첫 소식의 큰 사진. 깨지면 onFail 로 알려 목록 줄 모양으로 바꾸게 한다. */
export function NewsLeadImage({
  src,
  onFail,
}: {
  src: string;
  onFail: () => void;
}) {
  return (
    <ExternalNewsImage
      src={src}
      width={1200}
      height={630}
      onFail={onFail}
      className="aspect-[1200/630] w-full rounded-150 border border-border-subtle object-cover"
    />
  );
}

/** 소식 페이지 머리 이미지. 깨지면 자리째 사라진다. */
export function NewsHeroImage({
  imageUrl,
  title,
}: {
  imageUrl: string | null;
  title: string;
}) {
  const [failed, setFailed] = useState(false);
  const src = safeExternalUrl(imageUrl);
  if (!src || failed) return null;

  return (
    <ExternalNewsImage
      src={src}
      alt={`${title} 대표 이미지`}
      width={1200}
      height={630}
      eager
      onFail={() => setFailed(true)}
      className="aspect-[1200/630] w-full rounded-200 border border-border-subtle object-cover"
    />
  );
}
