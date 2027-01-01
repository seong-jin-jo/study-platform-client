import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { type ComponentProps, createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { HomeNewsFeedItem } from '@/components/news/home-news-feed-item';
import { NewsPickFrame } from '@/components/news/news-pick-frame';
import type { HomeNewsItem } from '@/types/news/home-news';

const COMMENT = '새 지식을 만드는 사고의 틀이 핵심이에요.';
const COMMENTARY_LINE = '해설 조회로 받은 한 줄';

function item(overrides: Partial<HomeNewsItem> = {}): HomeNewsItem {
  return {
    newsId: 1,
    title: '일반 소식',
    summary: '한 줄 요약 글',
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

const video = { originalUrl: 'https://youtu.be/KWX0G8HI3_k' };
const sns: Partial<HomeNewsItem> = {
  snsPost: {
    platform: 'X',
    handle: 'alice',
    displayName: '앨리스',
    avatarUrl: null,
    text: '원문 본문',
    postUrl: 'https://x.com/alice/status/1',
    postedAt: null,
    imageUrl: null,
    likeCount: 0,
    repostCount: 0,
    replyCount: 0,
  },
};

function render(news: HomeNewsItem) {
  const client = new QueryClient();
  client.setQueryData(
    ['news', 'commentary-line', news.newsId],
    COMMENTARY_LINE,
  );
  return renderToStaticMarkup(
    createElement(
      QueryClientProvider,
      { client },
      createElement(HomeNewsFeedItem, { item: news }),
    ),
  );
}

const count = (markup: string, text: string) => markup.split(text).length - 1;

describe('운영자 픽 소식 강조', () => {
  it.each([
    ['영상', video],
    ['글', {}],
    ['SNS', sns],
  ])('TC-PICK-W1 %s 카드는 픽이면 라벨과 생각 인용을 보인다', (_, shape) => {
    const markup = render(item({ ...shape, pick: true, pickComment: COMMENT }));

    expect(count(markup, 'data-testid="news-pick"')).toBe(1);
    expect(markup).toContain('data-pick-variant="quote"');
    expect(markup).toContain('제로원 픽');
    expect(count(markup, COMMENT)).toBe(1);
    expect(markup).toContain('href="/news/1"');
  });

  it('TC-PICK-W2 픽 영상·SNS 카드는 인용이 있으면 한 줄 요약을 겹쳐 보이지 않는다', () => {
    for (const shape of [video, sns]) {
      const markup = render(
        item({ ...shape, pick: true, pickComment: COMMENT }),
      );
      expect(markup).not.toContain('한 줄 요약 글');
    }
  });

  it('TC-PICK-W2b 픽 글 카드는 요약은 두고, 인용과 겹치는 해설 한 줄만 뺀다', () => {
    const markup = render(item({ pick: true, pickComment: COMMENT }));

    expect(markup).toContain('한 줄 요약 글');
    expect(markup).not.toContain(COMMENTARY_LINE);
  });

  it('TC-PICK-W3 생각이 없는 픽은 인용 없이 라벨만, 카드 내용은 그대로 둔다', () => {
    const videoMarkup = render(
      item({ ...video, pick: true, pickComment: null }),
    );
    expect(videoMarkup).toContain('제로원 픽');
    expect(videoMarkup).not.toContain('news-pick-comment');
    expect(videoMarkup).toContain('한 줄 요약 글');

    expect(render(item({ pick: true, pickComment: '  ' }))).toContain(
      COMMENTARY_LINE,
    );
  });

  // 스냅샷은 패치 전 코드(6b7cd31)의 출력으로 만든 것이다. 운영 API 는 아직 pick 을 주지 않는다.
  it.each([
    ['영상', video],
    ['글', {}],
    ['SNS', sns],
  ])('TC-PICK-W4 %s 카드는 pick 필드가 없으면 패치 전 화면과 같다', (_, shape) => {
    const old = render(item(shape));

    expect(old).toMatchSnapshot();
    expect(render(item({ ...shape, pick: false }))).toBe(old);
    expect(old).not.toContain('제로원 픽');
  });

  it('TC-PICK-W5 비교용 ribbon 안도 같은 내용을 담는다', () => {
    const markup = renderToStaticMarkup(
      createElement(
        NewsPickFrame,
        { comment: COMMENT, variant: 'ribbon' } as ComponentProps<
          typeof NewsPickFrame
        >,
        createElement('span', null, '카드'),
      ),
    );

    expect(markup).toContain('data-pick-variant="ribbon"');
    expect(markup).toContain(COMMENT);
    expect(markup).toContain('카드');
  });
});
