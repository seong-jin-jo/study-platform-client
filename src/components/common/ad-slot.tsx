'use client';

import { ChevronRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import Script from 'next/script';
import { useCallback, useEffect, useRef, useState } from 'react';
import { cn } from '@/components/common/ui/(shadcn)/lib/utils';

export type AdPlacement =
  | 'home'
  | 'home-feed'
  | 'community'
  | 'insights'
  | 'insight-article';

const PROMOTIONS: Record<
  AdPlacement,
  { href: string; image: string; title: string; description: string }
> = {
  home: {
    href: '/community',
    image: '/community/rooms/icons/room-web.jpg',
    title: '같이 막힌 곳을 풀 공부방을 찾아보세요',
    description: '오늘 글이 오가는 방부터 가볍게 둘러볼 수 있어요.',
  },
  // 홈 글 목록 사이 광고(회장 12-18 "홈탭 글 사이 적당한 곳에 광고"). 구글이 못 채우면 이 홍보가 뜬다.
  'home-feed': {
    href: '/insights',
    image: '/insights/worldmap/isl-web.png',
    title: '글 읽다 막히면 인사이트 섬에서 개념부터 잡아요',
    description: '주제별 개념글을 한 지도에서 이어 볼 수 있어요.',
  },
  community: {
    href: '/insights',
    image: '/insights/worldmap/isl-web.png',
    title: '공부방에서 이어 볼 인사이트 섬이 열려 있어요',
    description: '주제별 개념글과 화두를 한 지도에서 찾아보세요.',
  },
  insights: {
    href: '/insights',
    image: '/insights/worldmap/isl-api.png',
    title: '지금 열려 있는 섬을 따라가 보세요',
    description: '개념글을 읽고 같은 주제의 공부방까지 이어갈 수 있어요.',
  },
  'insight-article': {
    href: '/community',
    image: '/community/rooms/icons/room-auto.jpg',
    title: '읽은 내용을 같이 시험할 공부방이 있어요',
    description: '질문과 작업 기록이 오가는 방에서 다음 단계를 이어가세요.',
  },
};

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, never>>;
  }
}

const getFrameClasses = (placement: AdPlacement) => {
  if (placement === 'insight-article') {
    return {
      frame: 'h-ad-article-frame',
      surface: 'overflow-hidden rounded-200 border border-border-subtle',
    };
  }

  if (placement === 'community' || placement === 'home-feed') {
    return {
      frame: 'h-ad-banner-frame',
      surface: 'overflow-hidden rounded-200',
    };
  }

  return {
    frame:
      'h-ad-banner-frame rounded-200 border border-border-subtle bg-background-default p-100',
    surface: 'overflow-hidden rounded-125',
  };
};

function SelfPromotion({ placement }: { placement: AdPlacement }) {
  const promotion = PROMOTIONS[placement];

  return (
    <Link
      href={promotion.href}
      className="flex h-full min-w-0 items-center gap-125 bg-background-default px-150 transition-colors hover:bg-fill-neutral-subtle-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
    >
      <Image
        src={promotion.image}
        alt=""
        width={40}
        height={40}
        className="size-500 flex-none rounded-125 object-cover"
      />
      <span className="min-w-0 flex-1">
        <strong className="font-designer-14b text-text-strong line-clamp-2 block break-keep">
          {promotion.title}
        </strong>
        <span className="font-designer-14m lg:font-designer-12m text-text-subtle mt-25 line-clamp-1 block break-keep">
          {promotion.description}
        </span>
      </span>
      <ChevronRight
        className="size-200 flex-none text-text-subtle"
        aria-hidden="true"
      />
    </Link>
  );
}

function AdSenseUnit({
  clientId,
  placement,
  slotId,
}: {
  clientId: string;
  placement: AdPlacement;
  slotId: string;
}) {
  const initializedRef = useRef(false);
  const adUnitRef = useRef<HTMLModElement>(null);
  const [isUnfilled, setIsUnfilled] = useState(false);
  const requestAd = useCallback(() => {
    if (initializedRef.current) return;
    // 스크립트가 아직 로딩 중이어도 큐에 넣는다(구글 표준 패턴). 로딩 중에 마운트된 칸은
    // next/script onReady 가 다시 불리지 않아 요청이 빠지고 빈 칸으로 남았다(패치 0011 운영 관찰).
    window.adsbygoogle = window.adsbygoogle || [];
    window.adsbygoogle.push({});
    initializedRef.current = true;
  }, []);

  useEffect(() => {
    requestAd();
  }, [requestAd]);

  useEffect(() => {
    const adUnit = adUnitRef.current;
    if (!adUnit) return;

    const syncAdStatus = () => {
      setIsUnfilled(adUnit.dataset.adStatus === 'unfilled');
    };
    const observer = new MutationObserver(syncAdStatus);

    syncAdStatus();
    observer.observe(adUnit, {
      attributeFilter: ['data-ad-status'],
      attributes: true,
    });

    return () => observer.disconnect();
  }, []);

  const height =
    placement === 'insight-article'
      ? 'var(--spacing-ad-article-frame)'
      : 'var(--spacing-ad-banner-frame)';

  return (
    <>
      <Script
        id="google-adsense-script"
        strategy="afterInteractive"
        src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(clientId)}`}
        crossOrigin="anonymous"
        onReady={requestAd}
      />
      {isUnfilled ? (
        <SelfPromotion placement={placement} />
      ) : (
        <ins
          ref={adUnitRef}
          className="adsbygoogle"
          style={{ display: 'block', height, width: '100%' }}
          data-ad-client={clientId}
          data-ad-slot={slotId}
          data-full-width-responsive="false"
          data-ad-placement={placement}
        />
      )}
    </>
  );
}

export default function AdSlot({
  className,
  placement,
}: {
  className?: string;
  placement: AdPlacement;
}) {
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_ADSENSE_CLIENT_ID?.trim();
  const slotId = process.env.NEXT_PUBLIC_GOOGLE_ADSENSE_SLOT_ID?.trim();
  const hasAdSenseUnit = Boolean(clientId && slotId);
  const classes = getFrameClasses(placement);

  return (
    <aside
      className={cn('flex w-full flex-col', classes.frame, className)}
      data-testid={
        placement === 'home' ? 'home-ad-slot' : `ad-slot-${placement}`
      }
      data-ad-mode={hasAdSenseUnit ? 'adsense' : 'promotion'}
    >
      <div className={cn('min-h-0 w-full flex-1', classes.surface)}>
        {clientId && slotId ? (
          <AdSenseUnit
            clientId={clientId}
            placement={placement}
            slotId={slotId}
          />
        ) : (
          <SelfPromotion placement={placement} />
        )}
      </div>
    </aside>
  );
}
