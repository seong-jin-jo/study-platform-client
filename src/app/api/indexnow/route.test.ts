import { afterEach, describe, expect, it, vi } from 'vitest';
import { GET } from './route';

vi.mock('@/api/endpoints/seo/sitemap.server', () => ({
  collectSitemapResources: vi.fn(async () => [
    {
      type: 'ARTICLE',
      canonicalPath: '/insights/new',
      updatedAt: new Date().toISOString(),
    },
  ]),
}));

const call = (headers?: Record<string, string>) =>
  GET(new Request('http://localhost/api/indexnow', { headers }));

describe('GET /api/indexnow', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('seo-0018 P1: preview·로컬에서는 아무것도 보내지 않는다', async () => {
    const send = vi.fn();
    vi.stubGlobal('fetch', send);
    vi.stubEnv('VERCEL_ENV', 'preview');

    expect(await (await call()).json()).toEqual({
      sent: 0,
      skipped: 'not-production',
    });
    expect(send).not.toHaveBeenCalled();
  });

  it('seo-0018 P1: 비밀값이 설정돼 있으면 틀린 호출을 거절한다', async () => {
    const send = vi.fn();
    vi.stubGlobal('fetch', send);
    vi.stubEnv('VERCEL_ENV', 'production');
    vi.stubEnv('CRON_SECRET', 'expected');

    expect((await call({ authorization: 'Bearer wrong' })).status).toBe(401);
    expect(send).not.toHaveBeenCalled();
  });

  it('seo-0018 P1: 운영에서는 최근 주소를 키와 함께 보낸다', async () => {
    const send = vi.fn(
      async (_url: string, _init: RequestInit) =>
        new Response(null, { status: 200 }),
    );
    vi.stubGlobal('fetch', send);
    vi.stubEnv('VERCEL_ENV', 'production');
    vi.stubEnv('CRON_SECRET', '');

    expect(await (await call()).json()).toEqual({ sent: 1, status: 200 });
    const payload = JSON.parse(String(send.mock.calls[0][1].body));
    expect(payload.key).toMatch(/^[0-9a-f]{32}$/);
    expect(payload.urlList).toEqual(['https://www.zeroone.it.kr/insights/new']);
  });
});
