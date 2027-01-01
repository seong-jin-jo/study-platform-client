import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { HomeNewsFeedItem } from '@/components/news/home-news-feed-item';
import { listHomeNews } from '@/components/news/list-home-news';
import type { HomeNewsItem } from '@/types/news/home-news';

function newsItem(overrides: Partial<HomeNewsItem> = {}): HomeNewsItem {
  return {
    newsId: 1,
    title: 'React 20 새 기능 공개',
    summary: '개발자가 바로 확인할 수 있는 핵심 변경점입니다.',
    domain: 'example.com',
    originalUrl: 'https://example.com/react-20',
    sourceLabel: 'Example Dev',
    sourceType: 'OPS_PICK',
    publishedAt: '2026-11-26T10:00:00+09:00',
    helpfulCount: 12,
    commentCount: 3,
    myHelpful: false,
    ...overrides,
  };
}

function render(item: HomeNewsItem, commentary?: string) {
  const client = new QueryClient();
  if (commentary) {
    client.setQueryData(['news', 'commentary-line', item.newsId], commentary);
  }
  return renderToStaticMarkup(
    createElement(
      QueryClientProvider,
      { client },
      createElement(HomeNewsFeedItem, { item }),
    ),
  );
}

describe('HomeNewsFeedItem', () => {
  it('기술블로그 글은 제목·요약·원문 링크를 한 장에 둔다', () => {
    const markup = render(newsItem());

    expect(markup).toContain('React 20 새 기능 공개');
    expect(markup).toContain('핵심 변경점');
    expect(markup).toContain('href="https://example.com/react-20"');
    expect(markup).toContain('rel="noopener noreferrer nofollow ugc"');
    expect(markup).not.toContain('최근 IT 소식');
    expect(markup).not.toContain('제로원 한 줄');
  });

  it('우리 해설이 있으면 본문으로 보이고 상세로 간다', () => {
    const markup = render(
      newsItem({ newsId: 15, hasDetail: true }),
      '우리가 본 요점이에요.',
    );

    // 승인 시안 A: 해설 한 줄이 본문 자리에 오고 누르면 소식 상세로 간다.
    expect(markup).toContain('우리가 본 요점이에요.');
    expect(markup).not.toContain('핵심 변경점');
    expect(markup).toContain('href="/news/15"');
    expect(markup).not.toContain('자세히');
  });

  it('http(s)가 아닌 URL은 링크로 만들지 않는다', () => {
    const markup = render(newsItem({ originalUrl: 'data:text/html,alert(1)' }));
    expect(markup).not.toContain('data:text');
    expect(markup).not.toMatch(/<a(?:\s|>)/);
  });

  const snsPost = {
    platform: 'Threads' as const,
    handle: 'choi.openai',
    displayName: 'choi',
    avatarUrl: null as string | null,
    text: '원문 그대로',
    postUrl: 'https://www.threads.com/@choi.openai/post/a',
    postedAt: null,
    imageUrl: null,
    likeCount: 1,
    repostCount: 0,
    replyCount: 0,
  };

  it('프로필이 없으면 이니셜, 본문에 담긴 그림(data:)이면 사진을 얹는다', () => {
    const none = render(newsItem({ snsPost }));
    expect(none).toContain('>C</span>');
    expect(none).not.toContain('<img');

    const inline = render(
      newsItem({
        snsPost: { ...snsPost, avatarUrl: 'data:image/jpeg;base64,AAAA' },
      }),
    );
    expect(inline).toContain('src="data:image/jpeg;base64,AAAA"');

    const unsafe = render(
      newsItem({
        snsPost: { ...snsPost, avatarUrl: 'data:text/html;base64,AAAA' },
      }),
    );
    expect(unsafe).not.toContain('data:text');
  });

  it('묶음을 펴서 겹침 없이 최신순으로 준다', () => {
    const at = (newsId: number, hour: number) =>
      newsItem({ newsId, publishedAt: `2026-11-26T0${hour}:00:00+09:00` });
    const list = listHomeNews({
      enabled: true,
      bundles: [
        {
          bundleIndex: 0,
          featuredNewsId: null,
          featuredHeading: null,
          items: [at(1, 1), at(2, 3)],
        },
      ],
      more: { items: [at(2, 3), at(3, 2)], remaining: 0 },
    });
    expect(list.map((item) => item.newsId)).toEqual([2, 3, 1]);
  });
});
