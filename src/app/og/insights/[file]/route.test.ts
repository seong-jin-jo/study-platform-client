import { describe, expect, it, vi } from 'vitest';

const getArticleForSeo = vi.fn();
vi.mock('@/api/endpoints/seo/insight-seo.server', () => ({ getArticleForSeo }));
vi.mock('@/api/product/article-access', () => ({
  getInsightArticleMeta: async () =>
    new Map([['server-down', { categorySlug: 'column' }]]),
}));

const { GET } = await import('./route');
const call = (file: string) =>
  GET(new Request('https://example.com'), {
    params: Promise.resolve({ file }),
  });

describe('글별 공유 카드', () => {
  it('글 제목으로 PNG 를 만든다', async () => {
    getArticleForSeo.mockResolvedValue({ title: '서버 메모리 부족으로 다운' });
    const response = await call('server-down.png');
    const bytes = new Uint8Array(await response.arrayBuffer());
    expect(response.headers.get('content-type')).toBe('image/png');
    expect([...bytes.slice(1, 4)]).toEqual([80, 78, 71]);
    if (process.env.OG_SAMPLE_PATH) {
      const { writeFile } = await import('node:fs/promises');
      await writeFile(process.env.OG_SAMPLE_PATH, bytes);
    }
  }, 30_000);

  it('없는 글과 다른 확장자는 404 다', async () => {
    getArticleForSeo.mockResolvedValue(null);
    expect((await call('nope.png')).status).toBe(404);
    expect((await call('server-down')).status).toBe(404);
  });
});
