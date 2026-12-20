import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import {
  getNewsDetailInServer,
  getNewsSitemapResourcesInServer,
} from './news.server';

const json = (status: number, body: unknown = {}) =>
  new Response(JSON.stringify(body), { status });

describe('소식 서버 조회', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.stubEnv('NEXT_PUBLIC_API_BASE_URL', 'https://api.test/');
    vi.stubGlobal('fetch', fetchMock.mockReset());
  });

  it('404 만 없음으로 보고 5xx·깨진 응답은 던진다', async () => {
    fetchMock.mockResolvedValueOnce(json(404));
    await expect(getNewsDetailInServer(1)).resolves.toBeUndefined();
    fetchMock.mockResolvedValueOnce(json(503));
    await expect(getNewsDetailInServer(2)).rejects.toThrow('503');
    fetchMock.mockResolvedValueOnce(json(200, {}));
    await expect(getNewsDetailInServer(3)).rejects.toThrow('malformed');
  });

  it('모든 쪽을 돌아 색인 대상 소식만 모은다', async () => {
    const item = (newsId: number, indexable: boolean) => ({
      newsId,
      indexable,
      updatedAt: '2026-12-19T09:10:00+09:00',
    });
    fetchMock
      .mockResolvedValueOnce(
        json(200, {
          content: { items: [item(3, true), item(2, false)], hasNext: true },
        }),
      )
      .mockResolvedValueOnce(
        json(200, { content: { items: [item(1, true)], hasNext: false } }),
      );

    const resources = await getNewsSitemapResourcesInServer();

    expect(resources.map((resource) => resource.canonicalPath)).toEqual([
      '/news/3',
      '/news/1',
    ]);
    expect(fetchMock.mock.calls[1][0]).toBe(
      'https://api.test/api/v1/news?page=1&size=100',
    );
  });

  it('소식 API 가 없으면 빈 목록이다', async () => {
    fetchMock.mockResolvedValue(json(404));
    await expect(getNewsSitemapResourcesInServer()).resolves.toEqual([]);
  });
});
