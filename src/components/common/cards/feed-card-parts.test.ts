import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  FeedBody,
  FeedLinkBox,
  FeedMedia,
} from '@/components/common/cards/feed-card-parts';

describe('피드 카드 공용 부품', () => {
  it('TC-FEED-1 정상: 본문은 4줄로 자르고 전체가 상세 링크다', () => {
    const markup = renderToStaticMarkup(
      createElement(FeedBody, { text: '긴 본문', href: '/community/1' }),
    );
    expect(markup).toContain('href="/community/1"');
    expect(markup).toContain('line-clamp-4');
    expect(markup).not.toContain('더 보기');
  });

  it('TC-FEED-2 경계: 서버가 잘라 보낸 본문은 "더 보기"를 둔다', () => {
    const markup = renderToStaticMarkup(
      createElement(FeedBody, {
        text: '잘린 본문',
        href: '/community/1',
        cutByServer: true,
      }),
    );
    expect(markup).toContain('더 보기');
  });

  it('TC-FEED-3 거절: 갈 곳이 없으면 자르지도 링크를 두지도 않는다', () => {
    const markup = renderToStaticMarkup(
      createElement(FeedBody, { text: '본문' }),
    );
    expect(markup).not.toContain('line-clamp');
    expect(markup).not.toContain('<a');
  });

  it('TC-FEED-4 정상·경계: 그림 틀은 16:9 로 고정하고 자르지 않는다', () => {
    const markup = renderToStaticMarkup(
      createElement(FeedMedia, { src: 'https://example.com/a.png' }),
    );
    expect(markup).toContain('aspect-video');
    expect(markup).toContain('object-contain');
    expect(markup).toContain('loading="lazy"');
  });

  it('TC-FEED-5 거절: 안전한 원문 주소가 없으면 링크 상자는 링크가 아니다', () => {
    const markup = renderToStaticMarkup(
      createElement(FeedLinkBox, { title: '제목', domain: 'example.com' }),
    );
    expect(markup).toContain('제목');
    expect(markup).not.toContain('<a');
  });

  it('TC-FEED-6 경계: 띄어쓰기 없는 60자 글은 줄을 바꾼다', () => {
    const text = 'ㅋ'.repeat(60);
    const markup = renderToStaticMarkup(
      createElement(FeedBody, { text, href: '/community/1' }),
    );
    expect(markup).toContain(text);
    expect(markup).toContain('wrap-break-word');
    expect(markup).toContain('break-keep');
  });

  it('TC-FEED-7 정상: 밖으로 나가는 "더 보기"는 새 창을 알린다', () => {
    const markup = renderToStaticMarkup(
      createElement(FeedBody, {
        text: '원문',
        href: 'https://example.com',
        external: true,
        cutByServer: true,
      }),
    );
    expect(markup).toContain('새 창');
  });

  it('TC-FEED-8 거절: 제목 안에 놓이는 링크 없는 상자는 div 를 쓰지 않는다', () => {
    const markup = renderToStaticMarkup(
      createElement(FeedLinkBox, { title: '제목', domain: 'example.com' }),
    );
    expect(markup).not.toContain('<div');
  });
});
