'use client';

import { useEffect, useRef, useState } from 'react';
import { NewsSnsCard } from '@/components/news/news-sns-card';
import type { NewsSnsPost } from '@/types/news/home-news';
import { safeExternalUrl } from '@/utils/external-url';

const X_EMBED_SCRIPT = 'https://platform.twitter.com/widgets.js';

// 이 시간 안에 공식 임베드가 그려지지 않으면 우리 카드로 계속 보인다.
const EMBED_WAIT_MS = 10_000;
const POLL_MS = 500;
// iframe 이 이 높이(px)보다 커야 "그려졌다"로 본다. 생성 직후는 0×0 숨김이다.
const RENDERED_MIN_HEIGHT = 40;

interface TwttrEvents {
  bind?: (name: string, cb: () => void) => void;
  unbind?: (name: string, cb?: () => void) => void;
}

/**
 * 공식 임베드가 실제로 그려졌는지. iframe 이 DOM 에 생긴 것만으로는 성공이 아니다
 * (삭제된 글·차단은 iframe 이 0×0 이거나 곧 사라진다). 높이가 생긴 iframe 이 성공 신호다.
 */
export function isEmbedRendered(container: HTMLElement | null): boolean {
  if (!container) return false;
  return Array.from(container.querySelectorAll('iframe')).some(
    (frame) => frame.getBoundingClientRect().height >= RENDERED_MIN_HEIGHT,
  );
}

/** 임베드 스크립트를 (다시) 실행해 DOM 의 blockquote 를 iframe 으로 바꾸게 한다. */
function runEmbedScript(src: string, onLoad: () => void) {
  document.querySelectorAll(`script[src="${src}"]`).forEach((node) => {
    node.remove();
  });
  const script = document.createElement('script');
  script.src = src;
  script.async = true;
  script.onload = onLoad;
  document.body.appendChild(script);
  return script;
}

/**
 * 소식 상세의 SNS 원문. X 는 공식 임베드(widgets.js)를 우선하고, 그려지기 전과 실패했을 때
 * (삭제·차단·스크립트 오류)는 우리 원문 카드가 그 자리를 채운다.
 * Threads 는 공식 임베드가 삭제된 글도 같은 높이의 iframe 으로 그려 성공과 구분되지 않으므로
 * 상세에서도 우리 원문 카드만 쓴다.
 */
export function NewsSnsEmbed({
  post,
  summary,
}: {
  post: NewsSnsPost;
  summary: string;
}) {
  if (post.platform !== 'X') {
    return (
      <div data-testid="news-sns-embed">
        <NewsSnsCard
          post={post}
          summary={summary}
          testId="news-sns-fallback-card"
          fullText
        />
      </div>
    );
  }
  return <XEmbed post={post} summary={summary} />;
}

function XEmbed({ post, summary }: { post: NewsSnsPost; summary: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [embedded, setEmbedded] = useState(false);
  const postUrl = safeExternalUrl(post.postUrl);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !postUrl) return;
    const evaluate = () => setEmbedded(isEmbedRendered(container));
    const observer = new MutationObserver(evaluate);
    observer.observe(container, {
      childList: true,
      subtree: true,
      attributes: true,
    });
    const events = () =>
      (window as unknown as { twttr?: { events?: TwttrEvents } }).twttr?.events;
    // X 는 그려진 뒤 twttr 'rendered' 로 알린다. 성공은 이 신호가 오고 iframe 높이가 있을 때만이다.
    const onRendered = () => window.setTimeout(evaluate, 0);
    const script = runEmbedScript(X_EMBED_SCRIPT, () => {
      events()?.bind?.('rendered', onRendered);
      evaluate();
    });
    // 높이는 속성 변화 없이 늘 수 있어 제한시간 동안 짧게 다시 잰다. 이후엔 관찰자만 둔다.
    const startedAt = Date.now();
    const poll = window.setInterval(() => {
      evaluate();
      if (Date.now() - startedAt > EMBED_WAIT_MS) window.clearInterval(poll);
    }, POLL_MS);
    return () => {
      observer.disconnect();
      window.clearInterval(poll);
      events()?.unbind?.('rendered', onRendered);
      script.remove();
      setEmbedded(false);
    };
  }, [postUrl]);

  return (
    <div
      className="relative flex flex-col gap-200"
      data-testid="news-sns-embed"
    >
      {!embedded && (
        <NewsSnsCard
          post={post}
          summary={null}
          testId="news-sns-fallback-card"
          fullText
        />
      )}
      {postUrl && (
        <div
          ref={containerRef}
          className={
            embedded
              ? 'flex justify-center'
              : 'pointer-events-none invisible absolute top-0 left-0 w-full max-w-xl'
          }
          aria-hidden={!embedded}
          data-embedded={embedded}
        >
          <blockquote className="twitter-tweet" data-dnt="true">
            <p lang="ko" dir="ltr">
              {post.text}
            </p>
            &mdash; {post.displayName || post.handle} (@{post.handle}){' '}
            <a href={postUrl}>원문 보기</a>
          </blockquote>
        </div>
      )}
      {summary.trim() && (
        <div className="rounded-150 bg-background-neutral-subtle px-150 py-125">
          <p className="font-designer-12b text-text-brand">제로원 한 줄</p>
          <p className="font-designer-14r mt-50 text-text-default">{summary}</p>
        </div>
      )}
    </div>
  );
}
