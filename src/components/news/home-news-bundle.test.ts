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
  it('TC-WEB-09 정상: 강조 소식과 안전한 외부 링크 속성을 렌더한다', () => {
    const markup = renderCard(newsItem());

    expect(markup).toContain('오늘 가장 도움된 소식');
    expect(markup).toContain('target="_blank"');
    expect(markup).toContain('rel="noopener noreferrer nofollow ugc"');
    expect(markup).toContain('의견 3');
  });

  it('TC-WEB-11 정상: 승인 A안 표현 4곳(제목·투표 칸·선별 표시·의견 아이콘)을 렌더한다', () => {
    const markup = renderCard(newsItem());

    expect(markup).toContain('>오늘 들어온 IT 소식</h2>');
    expect(markup).not.toContain('>IT 소식</h2>');
    expect(markup).toMatch(
      /data-testid="home-news-vote"[^>]*>.*?<svg[^>]*aria-hidden="true".*?<span aria-hidden="true">12<\/span>/,
    );
    expect(markup).toContain('aria-label="도움됨 12"');
    expect(markup).not.toContain('>도움됨 12<');
    expect(markup).toContain('example.com');
    expect(markup).toContain('제로원이 고른 소식');
    expect(markup).toMatch(
      /data-testid="home-news-comment-icon"[^>]*aria-hidden="true"|aria-hidden="true"[^>]*data-testid="home-news-comment-icon"/,
    );
    expect(markup).toMatch(/<\/svg>의견 3<\/span>/);
  });

  it('TC-WEB-12 거절: 운영 선별이 아닌 소식에는 제로원이 고른 소식을 붙이지 않는다', () => {
    const markup = renderCard(
      newsItem({ sourceType: 'MEMBER_SHARE', sourceLabel: '서버지니' }),
    );

    expect(markup).not.toContain('제로원이 고른 소식');
    expect(markup).toContain('서버지니 공유');
  });

  it('TC-WEB-10 거절: http(s)가 아닌 URL은 클릭 링크로 만들지 않는다', () => {
    const markup = renderCard(
      newsItem({ originalUrl: 'data:text/html,alert(1)' }),
    );

    expect(markup).not.toContain('data:text');
    expect(markup).not.toMatch(/<a(?:\s|>)/);
    expect(markup).toContain('React 20 새 기능 공개');
  });
  it('출처가 토스면 토스 로고와 출처 이름을 보이고, 모르는 출처는 로고 없이 도메인을 보인다', () => {
    const toss = renderCard(
      newsItem({
        domain: 'toss.tech',
        sourceLabel: '토스 테크',
        originalUrl: 'https://toss.tech/article/paper-zero-1',
      }),
    );
    expect(toss).toContain('data-testid="home-news-source-logo"');
    expect(toss).toContain('alt="토스 로고"');
    expect(toss).toContain('<span>토스 테크</span>');

    const unknown = renderCard(newsItem());
    expect(unknown).not.toContain('home-news-source-logo');
    expect(unknown).toContain('<span>example.com</span>');
  });
});
