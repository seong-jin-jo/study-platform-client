'use client';

import { ExternalLink, Play } from 'lucide-react';
import Link from 'next/link';
import { type ReactNode, useEffect, useState } from 'react';
import HomeFeedCard, {
  formatHomeFeedTime,
} from '@/components/common/cards/home-feed-card';
import { cn } from '@/components/common/ui/(shadcn)/lib/utils';
import Button from '@/components/common/ui/button';
import {
  youtubeEmbedUrl,
  youtubeThumbnailUrl,
  youtubeWatchUrl,
} from '@/components/news/news-video-id';

/**
 * 16:9 영상 틀. 처음에는 썸네일 그림과 재생 버튼만 그리고(iframe·유튜브 요청 없음),
 * 누르면 그 자리에서 유튜브 임베드(nocookie)로 바뀐다.
 */
export function NewsVideoPlayer({
  videoId,
  title,
  className,
}: {
  videoId: string;
  title: string;
  className?: string;
}) {
  const [playing, setPlaying] = useState(false);
  const [thumbFailed, setThumbFailed] = useState(false);
  return (
    <div
      className={cn(
        'relative aspect-video w-full overflow-hidden rounded-150 bg-background-neutral-subtle',
        className,
      )}
      data-testid="news-video-player"
      data-playing={playing}
    >
      {playing ? (
        <iframe
          src={youtubeEmbedUrl(videoId)}
          title={`${title} 영상`}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          className="absolute inset-0 size-full border-0"
          data-testid="news-video-iframe"
        />
      ) : (
        <>
          {!thumbFailed && (
            // 외부 CDN 주소라 next/image 허용 목록을 쓰지 않는다(소식 썸네일과 같은 방식).
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={youtubeThumbnailUrl(videoId)}
              alt=""
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setThumbFailed(true)}
              className="absolute inset-0 size-full object-cover"
              data-testid="news-video-thumbnail"
            />
          )}
          <Button
            type="button"
            color="secondary"
            aria-label={`${title} 영상 재생`}
            onClick={() => setPlaying(true)}
            className="group absolute inset-0 size-full rounded-none bg-transparent hover:bg-transparent active:bg-transparent"
            data-testid="news-video-play"
          >
            <span className="flex size-700 items-center justify-center rounded-full bg-fill-brand-default-default text-text-inverse group-hover:bg-fill-brand-default-hover group-active:bg-fill-brand-default-pressed">
              <Play className="size-300" aria-hidden fill="currentColor" />
            </span>
          </Button>
        </>
      )}
    </div>
  );
}

const KST_DATE = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul',
  year: 'numeric',
  month: 'long',
  day: 'numeric',
});

/** 서버는 시간대가 고정된 절대 날짜를 그리고, 마운트 뒤에 상대 시각으로 바꾼다(서버·브라우저 글자 불일치 방지). */
function VideoTime({ publishedAt }: { publishedAt: string }) {
  const date = new Date(publishedAt);
  const absolute = Number.isNaN(date.getTime())
    ? '최근'
    : KST_DATE.format(date);
  const [label, setLabel] = useState(absolute);
  useEffect(() => {
    setLabel(formatHomeFeedTime(publishedAt));
  }, [publishedAt]);
  return <time dateTime={publishedAt}>{label}</time>;
}

/**
 * 유튜브 영상 소식 카드. 우리 커뮤니티 글 카드(HomeFeedCard)와 같은 틀에 영상 틀을 얹는다.
 * 영상 제목·채널은 소식의 기존 필드(title·sourceLabel)를 쓴다.
 */
export function NewsVideoCard({
  videoId,
  title,
  channel,
  sourceMark,
  publishedAt,
  summary,
  detailHref,
  meta,
  className,
  testId = 'news-video-card',
  headingLevel = 'h3',
}: {
  videoId: string;
  title: string;
  /** 없으면 채널·시각 줄을 그리지 않는다(홈은 카드 아래 소식 정보 줄이 대신한다). */
  channel?: string;
  /** 채널 이름 앞의 출처 로고. */
  sourceMark?: ReactNode;
  publishedAt?: string;
  summary?: string | null;
  /** 우리 소식 상세 페이지. 없으면 링크를 두지 않는다. */
  detailHref?: string;
  /** 아래 줄에 덧붙이는 우리 쪽 정보. */
  meta?: ReactNode;
  className?: string;
  testId?: string;
  headingLevel?: 'h2' | 'h3';
}) {
  const Heading = headingLevel;
  const one = summary?.trim();
  return (
    <HomeFeedCard
      className={className}
      data-testid={testId}
      aria-label={`유튜브 영상 ${title}`}
    >
      <NewsVideoPlayer videoId={videoId} title={title} />
      <Heading className="font-designer-16b mt-150 text-text-strong">
        {detailHref ? (
          <Link href={detailHref} className="hover:underline">
            {title}
          </Link>
        ) : (
          title
        )}
      </Heading>
      {channel && (
        <p className="font-designer-13m mt-50 flex flex-wrap items-center gap-x-75 text-text-subtle">
          {sourceMark}
          <span>{channel}</span>
          {publishedAt && (
            <>
              <span aria-hidden>·</span>
              <VideoTime publishedAt={publishedAt} />
            </>
          )}
        </p>
      )}
      {one && (
        <div className="mt-150 rounded-150 bg-background-neutral-subtle px-150 py-125">
          <p className="font-designer-12b text-text-brand">제로원 한 줄</p>
          <p
            className="font-designer-14r mt-50 text-text-default"
            data-testid="news-video-summary"
          >
            {one}
          </p>
        </div>
      )}
      <div className="font-designer-13b mt-150 flex flex-wrap items-center gap-x-150 gap-y-50 border-t border-border-subtle pt-150 text-text-subtle">
        <a
          href={youtubeWatchUrl(videoId)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-550 items-center gap-50 text-text-brand hover:underline"
          data-testid="news-video-original-link"
        >
          유튜브에서 보기
          <ExternalLink className="size-125" aria-hidden />
        </a>
        {meta}
        {detailHref && (
          <Link
            href={detailHref}
            className="ml-auto inline-flex min-h-550 items-center hover:text-text-default"
          >
            자세히
          </Link>
        )}
      </div>
    </HomeFeedCard>
  );
}
