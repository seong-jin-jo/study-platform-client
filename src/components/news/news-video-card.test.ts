// @vitest-environment jsdom

import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { HomeNewsBundleCard } from '@/components/news/home-news-bundle';
import { NewsVideoCard } from '@/components/news/news-video-card';
import type { HomeNewsBundle, HomeNewsItem } from '@/types/news/home-news';

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const ID = 'cuun2hXB_Zg';
const props = {
  videoId: ID,
  title: '지금 난리 난 대수면이론 반박',
  channel: '이면서다',
  publishedAt: '2026-12-22T01:00:00Z',
  summary: '제로원이 쓴 한 줄',
  detailHref: '/news/9',
};

// 공용 setup 이 매 테스트 뒤에 window·document 를 지우므로 한 테스트 안에서 차례로 확인한다.
describe('NewsVideoCard', () => {
  it('TC-VID-C1~C3 클릭 전 iframe 0개 → 누르면 nocookie iframe 1개, 링크는 새 창', () => {
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root: Root = createRoot(host);
    act(() => root.render(createElement(NewsVideoCard, props)));

    // C1 클릭 전: 썸네일과 재생 버튼만 있고 iframe 은 0개다.
    expect(host.querySelectorAll('iframe')).toHaveLength(0);
    expect(
      host
        .querySelector('[data-testid="news-video-thumbnail"]')
        ?.getAttribute('src'),
    ).toBe(`https://i.ytimg.com/vi/${ID}/hqdefault.jpg`);
    expect(host.textContent).toContain('지금 난리 난 대수면이론 반박');
    expect(host.textContent).toContain('이면서다');

    // C3 유튜브에서 보기는 새 창이고 상세 링크가 있다.
    const link = host.querySelector<HTMLAnchorElement>(
      '[data-testid="news-video-original-link"]',
    );
    expect(link?.getAttribute('href')).toBe(
      `https://www.youtube.com/watch?v=${ID}`,
    );
    expect(link?.getAttribute('target')).toBe('_blank');
    expect(link?.getAttribute('rel')).toBe('noopener noreferrer');
    expect(host.querySelector('a[href="/news/9"]')).not.toBeNull();

    // C2 누르면 그 자리에서 nocookie iframe 1개로 바뀐다.
    const play = host.querySelector<HTMLButtonElement>(
      '[data-testid="news-video-play"]',
    );
    expect(play).not.toBeNull();
    act(() => play?.click());
    const frames = host.querySelectorAll('iframe');
    expect(frames).toHaveLength(1);
    expect(frames[0].getAttribute('src')).toBe(
      `https://www.youtube-nocookie.com/embed/${ID}?autoplay=1`,
    );
    expect(host.querySelector('[data-testid="news-video-play"]')).toBeNull();
    expect(
      host.querySelector('[data-testid="news-video-thumbnail"]'),
    ).toBeNull();

    act(() => root.unmount());
    host.remove();
  });

  it('TC-VID-C4 서버 렌더에는 iframe 이 없다', () => {
    const markup = renderToStaticMarkup(createElement(NewsVideoCard, props));
    expect(markup).not.toContain('<iframe');
    expect(markup).toContain('data-testid="news-video-card"');
  });
});

function item(overrides: Partial<HomeNewsItem> = {}): HomeNewsItem {
  return {
    newsId: 1,
    title: '일반 소식',
    summary: '요약',
    domain: 'example.com',
    originalUrl: 'https://example.com/a',
    sourceLabel: '예시',
    sourceType: 'OPS_PICK',
    publishedAt: '2026-12-22T01:00:00Z',
    helpfulCount: 0,
    commentCount: 0,
    myHelpful: false,
    hasDetail: true,
    ...overrides,
  };
}

describe('홈 피드의 영상 소식', () => {
  it('TC-VID-H1 유튜브 원문 소식은 영상 카드, 나머지는 기존 줄로 보인다', () => {
    const bundle: HomeNewsBundle = {
      bundleIndex: 0,
      featuredNewsId: null,
      featuredHeading: null,
      items: [
        item({ newsId: 1 }),
        item({
          newsId: 2,
          title: '영상 소식',
          originalUrl: `https://youtu.be/${ID}?si=x`,
          imageUrl: 'https://i.ytimg.com/vi/x/hq.jpg',
        }),
      ],
    };
    const markup = renderToStaticMarkup(
      createElement(HomeNewsBundleCard, {
        bundle,
        more: { items: [], remaining: 0 },
        showMore: false,
      }),
    );
    expect(markup.match(/data-testid="home-news-video-item"/g)).toHaveLength(1);
    expect(markup.match(/data-testid="home-news-item"/g)).toHaveLength(1);
    expect(markup).not.toContain('<iframe');
  });

  it('TC-VID-H2 영상 카드에도 도움됨·의견 수와 회원 공유 표기가 보인다', () => {
    const render = (overrides: Partial<HomeNewsItem>) =>
      renderToStaticMarkup(
        createElement(HomeNewsBundleCard, {
          bundle: {
            bundleIndex: 0,
            featuredNewsId: 1,
            featuredHeading: null,
            items: [
              item({
                originalUrl: `https://youtu.be/${ID}`,
                sourceLabel: '제로원회원',
                ...overrides,
              }),
            ],
          },
          more: { items: [], remaining: 0 },
          showMore: false,
        }),
      );

    const markup = render({
      sourceType: 'MEMBER_SHARE',
      helpfulCount: 12,
      commentCount: 3,
    });
    expect(markup).toContain('data-testid="home-news-video-item"');
    expect(markup).toContain('가장 도움된 소식');
    expect(markup).toContain('도움됨 12');
    expect(markup).toContain('의견 3');
    expect(markup).toContain('제로원회원 공유');
    // 이름은 소식 정보 줄에 한 번만 나온다(카드 안에서 되풀이하지 않는다).
    expect(markup.match(/제로원회원/g)).toHaveLength(1);

    const none = render({});
    expect(none).not.toContain('도움됨');
    expect(none).not.toContain('의견');
  });
});
