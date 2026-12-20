import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { NewsDetail } from '@/types/news/news';
import NewsDetailPage, { metadata } from './page';

const { getNewsDetailInServer } = vi.hoisted(() => ({
  getNewsDetailInServer: vi.fn(),
}));
vi.mock('@/api/endpoints/news/news.server', () => ({ getNewsDetailInServer }));
vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('NOT_FOUND');
  },
}));

const news: NewsDetail = {
  newsId: 15,
  title: '페이퍼 제로 #1: 인터넷 은행에 종이 서류가 들어오면',
  summary: '종이 서류를 시스템이 먼저 읽게 바꿨어요.',
  commentary: '첫 문단입니다.\n\n둘째 문단입니다.',
  imageUrl: 'https://static.toss.im/cover.png',
  domain: 'toss.tech',
  originalUrl: 'https://toss.tech/article/paper-zero-1',
  sourceLabel: '토스 테크',
  sourceType: 'OPS_PICK',
  publishedAt: '2026-12-18T09:10:00+09:00',
  updatedAt: '2026-12-19T09:10:00+09:00',
  helpfulCount: 0,
  commentCount: 0,
  indexable: true,
};

const render = async (newsId = '15') =>
  renderToStaticMarkup(
    await NewsDetailPage({ params: Promise.resolve({ newsId }) }),
  );

describe('소식 상세 서버 HTML', () => {
  beforeEach(() => {
    getNewsDetailInServer.mockReset().mockResolvedValue(news);
  });

  it('제목·이미지·요약·해설·원문 링크와 검색 정보를 담는다', async () => {
    const html = await render();

    expect(html).toMatch(/<h1[^>]*>페이퍼 제로 #1/);
    expect(html).toContain('src="https://static.toss.im/cover.png"');
    expect(html).toContain('referrerPolicy="no-referrer"');
    expect(html).toContain(news.summary);
    expect(html).toContain('>첫 문단입니다.</p>');
    expect(html).toContain('>둘째 문단입니다.</p>');
    expect(html).toMatch(
      /<a href="https:\/\/toss\.tech\/article\/paper-zero-1"[^>]*rel="noopener noreferrer"/,
    );
    expect(html).toContain(
      '<link rel="canonical" href="https://www.zeroone.it.kr/news/15"/>',
    );
    expect(html).toContain('<meta name="robots" content="index,follow"/>');
    expect(html).toContain(
      '<meta property="og:image" content="https://static.toss.im/cover.png"/>',
    );
  });

  it('구조화 데이터는 해설의 글쓴이를 제로원으로, 원문을 근거로 적는다', async () => {
    const html = await render();

    expect(html).toContain('"@type":"Article"');
    expect(html).not.toContain('NewsArticle');
    expect(html).toContain(
      '"isBasedOn":"https://toss.tech/article/paper-zero-1"',
    );
    expect(html).toMatch(
      /"author":\{"@type":"Organization","name":"ZERO ONE IT"/,
    );
  });

  it('해설이 없으면 noindex 이고 해설 자리를 만들지 않는다', async () => {
    getNewsDetailInServer.mockResolvedValue({
      ...news,
      commentary: null,
      imageUrl: null,
      indexable: false,
    });
    const html = await render();

    expect(html).toContain('<meta name="robots" content="noindex,follow"/>');
    expect(html).not.toContain('제로원 해설');
    expect(html).not.toContain('준비 중');
    expect(html).not.toContain('"@type":"Article"');
    expect(html).not.toContain('data-testid="news-image"');
    expect(html).toContain('토스 테크 원문 보기');
  });

  it('http(s) 가 아닌 이미지·원문 주소는 내보내지 않는다', async () => {
    getNewsDetailInServer.mockResolvedValue({
      ...news,
      imageUrl: 'data:image/svg+xml,x',
      originalUrl: 'javascript:alert(1)',
    });
    const html = await render();

    expect(html).not.toContain('data:image');
    expect(html).not.toContain('javascript:');
  });

  it('없는 소식과 잘못된 번호만 404 다', async () => {
    getNewsDetailInServer.mockResolvedValue(undefined);
    await expect(render()).rejects.toThrow('NOT_FOUND');
    getNewsDetailInServer.mockClear();
    await expect(render('1e2')).rejects.toThrow('NOT_FOUND');
    expect(getNewsDetailInServer).not.toHaveBeenCalled();
  });

  it('API 장애는 404 로 바꾸지 않고 오류로 낸다', async () => {
    getNewsDetailInServer.mockRejectedValue(new Error('upstream 503'));
    await expect(render()).rejects.toThrow('upstream 503');
  });
});

describe('소식 상세 공유 태그', () => {
  it('사이트 공통 공유 제목·이미지를 물려받지 않는다', () => {
    expect(metadata).toEqual({
      openGraph: null,
      twitter: { card: 'summary_large_image' },
    });
  });
});
