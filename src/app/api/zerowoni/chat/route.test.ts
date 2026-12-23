import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  createTurnCookieValue,
  dayKey,
  ZEROWONI_COOKIE_NAME,
} from '@/features/zerowoni-chat/server/session-cookie';

const FORGED_COOKIE_TOKEN = 'forged.cookie.token';
const FORGED_HEADER_TOKEN = 'forged.header.token';

vi.mock('@/utils/server-cookie', () => ({
  getServerCookie: vi.fn(async () => FORGED_COOKIE_TOKEN),
}));
vi.mock('@/features/zerowoni-chat/server/anthropic-reply', () => ({
  createAnthropicStreamReply: () =>
    async function* () {
      yield '네, 제로워니예요.';
    },
}));
vi.mock('@/features/zerowoni-chat/server/site-context', () => ({
  getSiteContext: async () => ({ courses: [], news: [] }),
}));

const SECRET = 'route-test-secret';

describe('ZW-R1 라우트: 위조한 세션 헤더·토큰으로 회원 행세를 못 한다', () => {
  const backend = vi.fn(
    async (_url: string | URL | Request, _init?: RequestInit) =>
      new Response('{}', { status: 401 }),
  );

  beforeEach(() => {
    vi.stubEnv('ANTHROPIC_API_KEY', 'sk-test');
    vi.stubEnv('ZEROWONI_COOKIE_SECRET', SECRET);
    vi.stubEnv('NEXT_PUBLIC_API_BASE_URL', 'https://api.example.test');
    vi.stubGlobal('fetch', backend);
    backend.mockClear();
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('덮어쓰기 헤더와 서명 없는 토큰이 있어도 비로그인으로 다뤄 로그인 카드를 준다', async () => {
    const { POST } = await import('./route');
    const day = dayKey(new Date());
    const response = await POST(
      new Request('http://localhost/api/zerowoni/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          cookie: `${ZEROWONI_COOKIE_NAME}=${createTurnCookieValue(SECRET, 2, day)}`,
          'x-zeroone-auth-session-state': 'authenticated',
          'x-zeroone-auth-access-token': FORGED_HEADER_TOKEN,
          'x-zeroone-auth-member-id': '1',
          'x-real-ip': '5.5.5.5',
        },
        body: JSON.stringify({ messages: [{ role: 'user', content: '안녕' }] }),
      }),
    );
    expect(response.headers.get('x-zerowoni-kind')).toBe('login_required');

    // 토큰은 쿠키에서 읽어 백엔드로 검증했고, 헤더로 온 토큰은 쓰지 않았다.
    expect(backend).toHaveBeenCalledOnce();
    const [url, init] = backend.mock.calls[0];
    expect(String(url)).toBe('https://api.example.test/api/v1/auth/me');
    expect((init?.headers as Record<string, string>).Authorization).toBe(
      `Bearer ${FORGED_COOKIE_TOKEN}`,
    );
  });

  it('GET 은 오늘 남은 답변 수를 준다', async () => {
    const { GET } = await import('./route');
    const response = await GET();
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ limit: 100 });
  });
});
