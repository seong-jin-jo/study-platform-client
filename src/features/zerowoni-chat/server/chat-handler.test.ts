import { describe, expect, it, vi } from 'vitest';
import {
  type ChatDeps,
  handleChat,
  ipBucket,
  prepareMessages,
} from './chat-handler';
import { readZerowoniConfig } from './config';
import {
  createTurnCookieValue,
  dayKey,
  readTurnCookie,
  ZEROWONI_COOKIE_NAME,
} from './session-cookie';
import { hashKeyPart, MemoryUsageStore } from './usage-store';
import { KAKAO_CONSULT_URL } from '../model/constants';

const SECRET = 'test-secret';
const NOW = new Date('2026-12-21T05:00:00Z');
const TODAY = dayKey(NOW);

const baseConfig = {
  apiKey: 'sk-test',
  cookieSecret: SECRET,
  model: 'claude-haiku-5-5',
  dailyMaxReplies: 100,
  ipDailyMax: 10,
  memberDailyMax: 30,
};

const makeDeps = (overrides: Partial<ChatDeps> = {}): ChatDeps => ({
  config: baseConfig,
  store: new MemoryUsageStore(),
  now: () => NOW,
  readMemberId: async () => undefined,
  getSiteContext: async () => ({ courses: [], news: [] }),
  streamReply: async function* () {
    yield '안녕하세요, ';
    yield '제로워니예요.';
  },
  secureCookie: false,
  ...overrides,
});

const post = (
  deps: ChatDeps,
  question = '어떤 클래스부터 들을까요?',
  cookie?: string,
  ip = '1.1.1.1',
) =>
  handleChat(
    new Request('http://localhost/api/zerowoni/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-real-ip': ip,
        ...(cookie ? { cookie } : {}),
      },
      body: JSON.stringify({
        messages: [{ role: 'user', content: question }],
      }),
    }),
    deps,
  );

const cookieFrom = (response: Response): string | undefined =>
  response.headers.get('set-cookie')?.split(';')[0];

describe('ZW-01 비로그인은 답 2번 뒤 세 번째 질문에서 로그인 카드를 받는다', () => {
  it('첫 두 질문은 답을 받고 세 번째는 로그인 카드(답 없음)다', async () => {
    const streamReply = vi.fn(async function* () {
      yield '답이에요';
    });
    const deps = makeDeps({ streamReply });

    const first = await post(deps);
    expect(first.headers.get('x-zerowoni-kind')).toBe('reply');
    expect(await first.text()).toBe('답이에요');
    const cookie1 = cookieFrom(first);
    expect(cookie1).toContain(ZEROWONI_COOKIE_NAME);

    const second = await post(deps, '두 번째 질문', cookie1);
    expect(await second.text()).toBe('답이에요');
    const cookie2 = cookieFrom(second);

    const third = await post(deps, '세 번째 질문', cookie2);
    expect(third.headers.get('x-zerowoni-kind')).toBe('login_required');
    expect(streamReply).toHaveBeenCalledTimes(2);
  });

  it('로그인 회원은 쿠키 없이도 답을 받고 쿠키를 새로 심지 않는다', async () => {
    const deps = makeDeps({ readMemberId: async () => '77' });
    const response = await post(deps);
    expect(response.headers.get('x-zerowoni-kind')).toBe('reply');
    expect(response.headers.get('set-cookie')).toBeNull();
    await response.text();
  });
});

describe('ZW-02 위조·변조한 쿠키는 거부한다', () => {
  it('서명이 틀린 쿠키는 답 대신 로그인 카드를 준다', async () => {
    const streamReply = vi.fn(async function* () {
      yield 'x';
    });
    const forged = `${ZEROWONI_COOKIE_NAME}=0.${TODAY}.AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA`;
    const response = await post(makeDeps({ streamReply }), 'q', forged);
    expect(response.headers.get('x-zerowoni-kind')).toBe('login_required');
    expect(streamReply).not.toHaveBeenCalled();
  });

  it('다른 비밀로 서명한 쿠키(횟수를 0으로 고친 것)도 거부한다', async () => {
    const other = createTurnCookieValue('other-secret', 0, TODAY);
    const response = await post(
      makeDeps(),
      'q',
      `${ZEROWONI_COOKIE_NAME}=${other}`,
    );
    expect(response.headers.get('x-zerowoni-kind')).toBe('login_required');
  });

  it('횟수만 고친 쿠키는 서명 불일치로 invalid 다', () => {
    const value = createTurnCookieValue(SECRET, 2, TODAY).replace(/^2\./, '0.');
    expect(readTurnCookie(SECRET, value, TODAY)).toEqual({ state: 'invalid' });
  });

  it('어제 날짜의 정상 쿠키는 횟수 0으로 본다', () => {
    const value = createTurnCookieValue(SECRET, 2, '2026-12-20');
    expect(readTurnCookie(SECRET, value, TODAY)).toEqual({
      state: 'ok',
      count: 0,
    });
  });
});

describe('ZW-03 상한을 넘으면 카톡 상담을 안내한다', () => {
  it('전체 하루 상한을 넘으면 답 대신 카톡 안내를 준다', async () => {
    const store = new MemoryUsageStore();
    for (let i = 0; i < 100; i += 1) await store.increment('global', TODAY);
    const streamReply = vi.fn(async function* () {
      yield 'x';
    });
    const response = await post(makeDeps({ store, streamReply }));
    expect(response.headers.get('x-zerowoni-kind')).toBe('limit');
    expect(JSON.stringify(await response.json())).toContain(KAKAO_CONSULT_URL);
    expect(streamReply).not.toHaveBeenCalled();
  });

  it('같은 IP 가 하루 상한을 넘으면 카톡 안내를 준다', async () => {
    const store = new MemoryUsageStore();
    for (let i = 0; i < 10; i += 1) {
      await store.increment(`ip:${hashKeyPart('9.9.9.9')}`, TODAY);
    }
    const response = await post(makeDeps({ store }), 'q', undefined, '9.9.9.9');
    expect(response.headers.get('x-zerowoni-kind')).toBe('limit');
  });

  it('로그인 회원은 하루 30답 뒤에 카톡 안내를 받는다', async () => {
    const store = new MemoryUsageStore();
    for (let i = 0; i < 30; i += 1) await store.increment('member:5', TODAY);
    const response = await post(
      makeDeps({ store, readMemberId: async () => '5' }),
    );
    expect(response.headers.get('x-zerowoni-kind')).toBe('limit');
  });

  it('호출이 실패하면 상한과 쿠키 횟수를 올리지 않는다', async () => {
    const store = new MemoryUsageStore();
    const deps = makeDeps({
      store,
      streamReply: () =>
        ({
          next: async () => {
            throw new Error('upstream down');
          },
          return: async () => ({ done: true, value: undefined }),
          [Symbol.asyncIterator]() {
            return this;
          },
        }) as unknown as AsyncGenerator<string, void, void>,
    });
    const response = await post(deps);
    expect(response.headers.get('set-cookie')).toBeNull();
    expect(await store.get('global', TODAY)).toBe(0);
    expect(await response.text()).toContain(KAKAO_CONSULT_URL);
  });
});

describe('ZW-04 키·환경변수가 없으면 꺼진다', () => {
  it('ANTHROPIC_API_KEY 나 ZEROWONI_COOKIE_SECRET 이 없으면 설정이 없다', () => {
    expect(readZerowoniConfig({})).toBeUndefined();
    expect(readZerowoniConfig({ ANTHROPIC_API_KEY: 'k' })).toBeUndefined();
    expect(readZerowoniConfig({ ZEROWONI_COOKIE_SECRET: 's' })).toBeUndefined();
  });

  it('둘 다 있으면 기본값(haiku, 100, 10, 30)으로 켜진다', () => {
    expect(
      readZerowoniConfig({
        ANTHROPIC_API_KEY: 'k',
        ZEROWONI_COOKIE_SECRET: 's',
      }),
    ).toMatchObject({
      model: 'claude-haiku-5-5',
      dailyMaxReplies: 100,
      ipDailyMax: 10,
      memberDailyMax: 30,
    });
  });

  it('ZEROWONI_ENABLED=false 면 키가 있어도 꺼진다', () => {
    expect(
      readZerowoniConfig({
        ANTHROPIC_API_KEY: 'k',
        ZEROWONI_COOKIE_SECRET: 's',
        ZEROWONI_ENABLED: 'false',
      }),
    ).toBeUndefined();
  });

  it('설정이 없으면 라우트는 503 disabled 를 준다', async () => {
    const response = await post(makeDeps({ config: undefined }));
    expect(response.status).toBe(503);
    expect(response.headers.get('x-zerowoni-kind')).toBe('disabled');
  });
});

describe('ZW-05 입력 검증', () => {
  it('질문은 500자로 자르고 이력은 최근 16개만 보낸다', () => {
    const turns = Array.from({ length: 30 }, (_, i) => ({
      role: i % 2 === 0 ? ('user' as const) : ('assistant' as const),
      content: `m${i}`,
    }));
    turns.push({ role: 'user', content: 'a'.repeat(900) });
    const prepared = prepareMessages(turns);
    expect(prepared?.at(-1)?.content).toHaveLength(500);
    expect(prepared?.length).toBeLessThanOrEqual(16);
    expect(prepared?.[0].role).toBe('user');
  });

  it('마지막이 사용자 질문이 아니면 거절한다', () => {
    expect(
      prepareMessages([{ role: 'assistant', content: 'x' }]),
    ).toBeUndefined();
  });

  it('본문이 틀리면 400 이다', async () => {
    const response = await handleChat(
      new Request('http://localhost/api/zerowoni/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{"messages": []}',
      }),
      makeDeps(),
    );
    expect(response.status).toBe(400);
  });
});

describe('ZW-S4 빈 답·IPv6·출처 검사', () => {
  it('빈 답도 IP 상한에 들어간다', async () => {
    const streamReply = vi.fn(async function* (): AsyncGenerator<string> {});
    const deps = makeDeps({
      streamReply,
      config: { ...baseConfig, ipDailyMax: 2 },
    });
    await post(deps);
    await post(deps);
    const third = await post(deps);
    expect(third.headers.get('x-zerowoni-kind')).toBe('limit');
    expect(streamReply).toHaveBeenCalledTimes(2);
  });

  it('같은 /64 의 IPv6 는 한 사람으로 센다', async () => {
    const deps = makeDeps({ config: { ...baseConfig, ipDailyMax: 1 } });
    await (await post(deps, 'q', undefined, '2001:db8:1:2::1')).text();
    const same = await post(
      deps,
      'q',
      undefined,
      '2001:0db8:0001:0002:ffff::9',
    );
    expect(same.headers.get('x-zerowoni-kind')).toBe('limit');
    const other = await post(deps, 'q', undefined, '2001:db8:1:3::1');
    expect(other.headers.get('x-zerowoni-kind')).toBe('reply');
    expect(ipBucket('::ffff:1.2.3.4')).toBe('1.2.3.4');
    expect(ipBucket('1.2.3.4')).toBe('1.2.3.4');
  });

  it.each([
    ['https://evil.example', 'application/json', 403],
    ['null', 'application/json', 403],
    ['https://other.vercel.app', 'application/json', 403],
    ['https://www.zeroone.it.kr', 'text/plain', 415],
    ['https://www.zeroone.it.kr', 'application/json', 200],
    ['https://zeroone.it.kr', 'application/json; charset=utf-8', 200],
    ['https://preview-x.vercel.app', 'application/json', 200],
  ])('Origin %s, %s 는 %i', async (origin, type, status) => {
    const streamReply = vi.fn(async function* () {
      yield '답';
    });
    const response = await handleChat(
      new Request('https://preview-x.vercel.app/api/zerowoni/chat', {
        method: 'POST',
        headers: { origin, 'content-type': type },
        body: JSON.stringify({ messages: [{ role: 'user', content: 'q' }] }),
      }),
      makeDeps({ streamReply }),
    );
    expect(response.status).toBe(status);
    expect(streamReply).toHaveBeenCalledTimes(status === 200 ? 1 : 0);
  });
});
