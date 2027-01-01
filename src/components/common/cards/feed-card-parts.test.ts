import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  FeedBody,
  FeedLinkBox,
  feedMediaShape,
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

  it('TC-FEED-4 정상·경계: 그림 틀은 원본 비율을 따르고 세로 그림은 자르지 않는다', () => {
    expect(feedMediaShape(1200, 630)).toBe('aspect-video object-cover');
    expect(feedMediaShape(800, 600)).toBe('aspect-4/3 object-cover');
    expect(feedMediaShape(600, 600)).toBe('aspect-square object-contain');
    expect(feedMediaShape(600, 900)).toBe('aspect-4/5 object-contain');
    expect(feedMediaShape(0, 0)).toBe('aspect-video object-cover');
  });

  it('TC-FEED-5 거절: 안전한 원문 주소가 없으면 링크 상자는 링크가 아니다', () => {
    const markup = renderToStaticMarkup(
      createElement(FeedLinkBox, { title: '제목', domain: 'example.com' }),
    );
    expect(markup).toContain('제목');
    expect(markup).not.toContain('<a');
  });
});
