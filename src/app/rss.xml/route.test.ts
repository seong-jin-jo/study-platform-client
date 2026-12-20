import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { NewsDetail } from '@/types/news/news';
import { GET } from './route';

const { getNewsPageInServer } = vi.hoisted(() => ({
  getNewsPageInServer: vi.fn(),
}));
vi.mock('@/api/endpoints/news/news.server', () => ({ getNewsPageInServer }));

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

describe('rss.xml', () => {
  beforeEach(() => {
    getNewsPageInServer.mockReset();
  });

  it('우리 주소를 가리키는 RSS 2.0 을 낸다', async () => {
    getNewsPageInServer.mockResolvedValue({
      items: [{ ...news, title: 'A & B <C>\u0007' }],
    });
    const response = await GET();
    const body = await response.text();

    expect(response.headers.get('content-type')).toBe(
      'application/rss+xml; charset=utf-8',
    );
    expect(body).toMatch(/^<\?xml[^>]+><rss version="2\.0"/);
    expect(body).toContain('<link>https://www.zeroone.it.kr/news/15</link>');
    expect(body).not.toContain('<link>https://toss.tech');
    expect(body).toContain('<title>A &amp; B &lt;C&gt;</title>');
    expect(body).toContain('<pubDate>Fri, 18 Dec 2026 00:10:00 GMT</pubDate>');
  });

  it('옛 백엔드는 404, 장애는 503 이다', async () => {
    getNewsPageInServer.mockResolvedValue(undefined);
    expect((await GET()).status).toBe(404);

    vi.spyOn(console, 'error').mockImplementation(() => {});
    getNewsPageInServer.mockRejectedValue(new Error('down'));
    expect((await GET()).status).toBe(503);
  });
});
