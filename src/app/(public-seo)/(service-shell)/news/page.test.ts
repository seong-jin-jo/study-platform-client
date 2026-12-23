import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { NewsDetail } from '@/types/news/news';
import NewsListPage, { metadata } from './page';

const { getNewsPageInServer } = vi.hoisted(() => ({
  getNewsPageInServer: vi.fn(),
}));
vi.mock('@/api/endpoints/news/news.server', () => ({
  getNewsPageInServer,
  NEWS_PAGE_SIZE: 20,
}));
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

const render = async (page?: string) =>
  renderToStaticMarkup(
    await NewsListPage({ searchParams: Promise.resolve({ page }) }),
  );

describe('소식 목록 서버 HTML', () => {
  beforeEach(() => {
    getNewsPageInServer.mockReset().mockResolvedValue({
      items: [news],
      page: 0,
      size: 20,
      totalElements: 45,
      hasNext: true,
    });
  });

  it('소식 페이지와 다음 쪽을 실제 링크로 낸다', async () => {
    const html = await render();

    expect(getNewsPageInServer).toHaveBeenCalledWith(0);
    expect(html).toContain('href="/news/15"');
    expect(html).toContain('href="/news?page=2"');
    expect(html).toContain('href="/news?page=3"');
    expect(html).toContain(
      '<link rel="canonical" href="https://www.zeroone.it.kr/news"/>',
    );
  });

  it('영상 카드에도 출처 로고가 남는다', async () => {
    getNewsPageInServer.mockResolvedValue({
      items: [{ ...news, originalUrl: 'https://youtu.be/cuun2hXB_Zg' }],
      page: 0,
      size: 20,
      totalElements: 1,
      hasNext: false,
    });
    const html = await render();

    expect(html).toContain('data-testid="news-list-video-item"');
    expect(html).toContain('data-testid="home-news-source-logo"');
  });

  it('2쪽은 자기 주소를 대표 주소로 쓴다', async () => {
    const html = await render('2');

    expect(getNewsPageInServer).toHaveBeenCalledWith(1);
    expect(html).toContain(
      '<link rel="canonical" href="https://www.zeroone.it.kr/news?page=2"/>',
    );
  });

  it('소식 API 가 없는 옛 백엔드와 범위를 넘은 쪽은 404 다', async () => {
    getNewsPageInServer.mockResolvedValue(undefined);
    await expect(render()).rejects.toThrow('NOT_FOUND');
    getNewsPageInServer.mockResolvedValue({
      items: [],
      page: 8,
      size: 20,
      totalElements: 45,
      hasNext: false,
    });
    await expect(render('9')).rejects.toThrow('NOT_FOUND');
  });

  it('API 장애는 오류로 낸다', async () => {
    getNewsPageInServer.mockRejectedValue(new Error('upstream 503'));
    await expect(render()).rejects.toThrow('upstream 503');
  });
});

describe('소식 목록 공유 태그', () => {
  it('사이트 공통 공유 제목·이미지를 물려받지 않는다', () => {
    expect(metadata).toEqual({
      openGraph: null,
      twitter: { card: 'summary_large_image' },
    });
  });
});
