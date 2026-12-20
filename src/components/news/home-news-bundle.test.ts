import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { HomeNewsBundleCard } from '@/components/news/home-news-bundle';
import type { HomeNewsBundle, HomeNewsItem } from '@/types/news/home-news';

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

function bundle(item: HomeNewsItem): HomeNewsBundle {
  return {
    bundleIndex: 0,
    featuredNewsId: item.newsId,
    featuredHeading: '오늘 가장 도움된 소식',
    items: [item],
  };
}

function renderCard(item: HomeNewsItem) {
  return renderToStaticMarkup(
    createElement(HomeNewsBundleCard, {
      bundle: bundle(item),
      more: { items: [], remaining: 0 },
      showMore: true,
    }),
  );
}

describe('HomeNewsBundleCard', () => {
  it('TC-WEB-09 정상: 안전한 외부 링크 속성과 도움됨·의견 수를 렌더한다', () => {
    const markup = renderCard(newsItem());

    expect(markup).toContain('>최근 IT 소식</h2>');
    expect(markup).not.toContain('오늘 들어온');
    expect(markup).toContain('target="_blank"');
    expect(markup).toContain('rel="noopener noreferrer nofollow ugc"');
    expect(markup).toContain('도움됨 12');
    expect(markup).toContain('의견 3');
  });

  it('TC-WEB-11 경계: 표를 받은 소식에만 가장 도움된 소식을 붙이고 0은 숨긴다', () => {
    expect(renderCard(newsItem())).toContain('가장 도움된 소식');

    const noVotes = renderCard(newsItem({ helpfulCount: 0, commentCount: 0 }));
    expect(noVotes).not.toContain('가장 도움된 소식');
    expect(noVotes).not.toContain('도움됨 0');
    expect(noVotes).not.toContain('의견 0');
  });

  it('TC-WEB-12 정상: 회원이 공유한 소식은 공유한 사람을 밝힌다', () => {
    const markup = renderCard(
      newsItem({ sourceType: 'MEMBER_SHARE', sourceLabel: '서버지니' }),
    );

    expect(markup).toContain('서버지니 공유');
  });

  it('첫 소식은 큰 사진, 나머지는 목록 사진으로 보인다', () => {
    const image = (newsId: number) => `https://static.toss.im/${newsId}.png`;
    const items = [1, 2, 3].map((newsId) =>
      newsItem({ newsId, imageUrl: image(newsId), hasDetail: true }),
    );
    const markup = renderToStaticMarkup(
      createElement(HomeNewsBundleCard, {
        bundle: { ...bundle(items[1]!), items },
        more: { items: [newsItem({ newsId: 4 })], remaining: 0 },
        showMore: true,
      }),
    );
    const widths = [
      ...markup.matchAll(
        /<img[^>]*src="https:\/\/static\.toss\.im\/(\d)\.png"[^>]*width="(\d+)"/g,
      ),
    ].map(([, id, width]) => [id, width]);

    expect(widths).toEqual([
      ['2', '1200'],
      ['1', '112'],
      ['3', '112'],
    ]);
    expect(markup).not.toContain('개 더 보기');
  });

  it('TC-WEB-10 거절: http(s)가 아닌 URL은 클릭 링크로 만들지 않는다', () => {
    const markup = renderCard(
      newsItem({ originalUrl: 'data:text/html,alert(1)' }),
    );

    expect(markup).not.toContain('data:text');
    expect(markup).not.toMatch(/<a(?:\s|>)/);
    expect(markup).toContain('React 20 새 기능 공개');
  });
  it('출처가 토스면 이름 옆에 로고를 두고, 모르는 출처는 이름만 보인다', () => {
    const toss = renderCard(
      newsItem({ domain: 'toss.tech', sourceLabel: '토스 테크' }),
    );
    expect(toss).toMatch(
      /<img[^>]*data-testid="home-news-source-logo"[^>]*>토스 테크<\/span>/,
    );

    const unknown = renderCard(newsItem());
    expect(unknown).not.toContain('home-news-source-logo');
    expect(unknown).toContain('>Example Dev</span>');
  });

  it('소식 페이지가 있으면 제목이 우리 주소로 가고 모두 보기를 보인다', () => {
    const markup = renderCard(newsItem({ newsId: 15, hasDetail: true }));

    expect(markup).toMatch(/<a [^>]*href="\/news\/15"/);
    expect(markup).not.toContain('https://example.com/react-20');
    expect(markup).not.toContain('nofollow');
    expect(markup).not.toContain('target="_blank"');
    expect(markup).toContain('모두 보기');
  });

  it('옛 백엔드 응답이면 원문 링크를 유지하고 모두 보기를 숨긴다', () => {
    const markup = renderCard(newsItem());

    expect(markup).toContain('href="https://example.com/react-20"');
    expect(markup).not.toContain('모두 보기');
  });

  it('첫 소식에 쓸 사진이 없으면 큰 칸 없이 모두 목록 줄로 보인다', () => {
    const toss = { domain: 'toss.tech', sourceLabel: '토스 테크' };

    const withImage = renderCard(
      newsItem({ ...toss, imageUrl: 'https://static.toss.im/cover.png' }),
    );
    expect(withImage).toContain('data-news-layout="lead"');
    expect(withImage).not.toContain('news-image-fallback');

    for (const imageUrl of [undefined, null, 'javascript:alert(1)']) {
      const markup = renderCard(newsItem({ ...toss, imageUrl }));
      expect(markup).not.toContain('data-news-layout="lead"');
      expect(markup).not.toContain('data-testid="news-image"');
      expect(markup).toContain('data-testid="news-image-fallback"');
    }
  });

  it('목록 사진은 글이 길어도 세로로 늘어나지 않는다', () => {
    const toss = { domain: 'toss.tech', sourceLabel: '토스 테크' };
    const first = newsItem({
      ...toss,
      imageUrl: 'https://static.toss.im/1.png',
    });
    const second = newsItem({ ...first, newsId: 2 });
    const markup = renderToStaticMarkup(
      createElement(HomeNewsBundleCard, {
        bundle: { ...bundle(first), items: [first, second] },
        more: { items: [], remaining: 0 },
        showMore: false,
      }),
    );

    expect(markup).toMatch(/<img[^>]*width="112"[^>]*class="[^"]*self-start/);
  });

  it('제목 링크가 카드 전체를 덮는다', () => {
    const markup = renderCard(newsItem({ hasDetail: true }));

    expect(markup).toMatch(/<article class="relative /);
    expect(markup).toMatch(/<a [^>]*class="[^"]*after:absolute after:inset-0/);
  });

  it('피드 중간 묶음에는 가장 도움된 소식을 다시 붙이지 않는다', () => {
    const markup = renderToStaticMarkup(
      createElement(HomeNewsBundleCard, {
        bundle: { ...bundle(newsItem()), bundleIndex: 1 },
        more: { items: [], remaining: 0 },
        showMore: false,
      }),
    );

    expect(markup).not.toContain('가장 도움된 소식');
  });
});
