import { isIPv6 } from 'node:net';
import { z } from 'zod';
import type { ZerowoniConfig } from './config';
import type { SiteContext } from './prompt';
import { buildSystemPrompt } from './prompt';
import { ReplyLinkFilter } from './reply-filter';
import {
  createTurnCookieValue,
  dayKey,
  readTurnCookie,
  ZEROWONI_COOKIE_MAX_AGE_SECONDS,
  ZEROWONI_COOKIE_NAME,
} from './session-cookie';
import { hashKeyPart, type UsageStore } from './usage-store';
import {
  ANON_REPLY_LIMIT,
  type ChatReplyKind,
  type ChatTurn,
  ERROR_MESSAGE,
  KIND_HEADER,
  REMAINING_HEADER,
  LIMIT_HEADER,
  LIMIT_MESSAGE,
  MAX_ASSISTANT_HISTORY_CHARS,
  MAX_HISTORY_MESSAGES,
  MAX_INPUT_CHARS,
} from '../model/constants';

export interface ChatDeps {
  config: ZerowoniConfig | undefined;
  store: UsageStore;
  now: () => Date;
  /** 백엔드가 토큰을 검증한 회원 번호. 검증이 안 되면 undefined. */
  readMemberId: () => Promise<string | undefined>;
  getSiteContext: () => Promise<SiteContext>;
  /** 답을 조각으로 흘려보낸다. 호출 실패는 throw. */
  streamReply: (args: {
    system: string;
    messages: ChatTurn[];
    signal: AbortSignal;
  }) => AsyncGenerator<string, void, void>;
  secureCookie: boolean;
  /** IP 를 읽을 신뢰 헤더 출처. Vercel 운영은 'vercel', Cloudflare 앞단(테스트 서버)은 'cloudflare'. */
  ipSource?: 'vercel' | 'cloudflare';
}

const bodySchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().max(4_000),
      }),
    )
    .min(1)
    .max(60),
});

const json = (
  kind: ChatReplyKind | 'usage',
  body: Record<string, unknown>,
  status = 200,
  extraHeaders: Record<string, string> = {},
): Response =>
  new Response(JSON.stringify({ kind, ...body }), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      [KIND_HEADER]: kind,
      ...extraHeaders,
    },
  });

/** 남은 횟수는 공유 저장소일 때만 알린다(서버 메모리 카운터는 인스턴스마다 값이 달라 보여 줄 수 없다). */
const usageHeaders = (
  deps: ChatDeps,
  limit: number,
  remaining: number,
): Record<string, string> => ({
  [LIMIT_HEADER]: String(limit),
  ...(deps.store.kind === 'rest'
    ? { [REMAINING_HEADER]: String(remaining) }
    : {}),
});

const readCookie = (request: Request, name: string): string | undefined => {
  const header = request.headers.get('cookie');
  if (!header) return undefined;
  for (const part of header.split(';')) {
    const index = part.indexOf('=');
    if (index > 0 && part.slice(0, index).trim() === name) {
      return part.slice(index + 1).trim();
    }
  }
  return undefined;
};

/**
 * 클라이언트가 못 바꾸는 헤더만 믿는다.
 * - vercel: Vercel 이 x-vercel-forwarded-for·x-real-ip 를 자기가 본 접속 주소로 덮어쓴다(운영).
 * - cloudflare: 앞단이 Cloudflare 이면 cf-connecting-ip 를 덮어쓴다(테스트 서버). Vercel 헤더는 클라이언트가 보낼 수 있어 쓰지 않는다.
 * x-forwarded-for 는 맨 앞 값을 클라이언트가 정할 수 있어 어느 쪽에서도 쓰지 않는다.
 * 읽을 헤더가 없으면 undefined(IP 상한은 건너뛰고 쿠키·전체 상한으로 막는다).
 */
export const trustedClientIp = (
  request: Request,
  source: 'vercel' | 'cloudflare' = 'vercel',
): string | undefined => {
  const value =
    source === 'cloudflare'
      ? request.headers.get('cf-connecting-ip')
      : (request.headers.get('x-vercel-forwarded-for') ??
        request.headers.get('x-real-ip'));
  const first = value?.split(',')[0]?.trim();
  return first ? ipBucket(first) : undefined;
};

/** IPv6 는 한 사람이 /64 안에서 주소를 마음대로 바꿀 수 있어 앞 64비트로 묶는다. */
export const ipBucket = (ip: string): string => {
  const address = ip.split('%')[0].toLowerCase();
  if (!isIPv6(address)) return address;
  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/.exec(address);
  if (mapped) return mapped[1];
  const [head, tail] = address.split('::');
  const left = head ? head.split(':') : [];
  const right = tail ? tail.split(':') : [];
  const gap =
    tail === undefined ? 0 : Math.max(0, 8 - left.length - right.length);
  const groups = [...left, ...Array<string>(gap).fill('0'), ...right];
  return `${groups
    .slice(0, 4)
    .map((group) => Number.parseInt(group, 16).toString(16))
    .join(':')}::/64`;
};

const ALLOWED_ORIGIN_HOSTS = ['www.zeroone.it.kr', 'zeroone.it.kr'];

/**
 * 다른 사이트가 방문자 브라우저로 부르는 요청을 거른다. 브라우저는 POST 에 Origin 을 붙인다.
 * 운영 도메인과, 요청을 받은 바로 그 호스트(미리보기·테스트·로컬)만 받는다.
 * Origin 이 없는 요청은 브라우저의 교차 출처 요청이 아니라서 상한으로만 막는다.
 */
export const isAllowedOrigin = (request: Request): boolean => {
  const origin = request.headers.get('origin');
  if (origin === null) return true;
  try {
    const { host } = new URL(origin);
    const self = request.headers.get('host') ?? new URL(request.url).host;
    return host === self || ALLOWED_ORIGIN_HOSTS.includes(host);
  } catch {
    return false;
  }
};

const isJsonRequest = (request: Request): boolean =>
  request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() ===
  'application/json';

const turnCookieHeader = (
  deps: ChatDeps,
  secret: string,
  count: number,
  day: string,
): string =>
  [
    `${ZEROWONI_COOKIE_NAME}=${createTurnCookieValue(secret, count, day)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${ZEROWONI_COOKIE_MAX_AGE_SECONDS}`,
    ...(deps.secureCookie ? ['Secure'] : []),
  ].join('; ');

/** 모델에 보낼 이력: 최근 N개, 질문은 500자까지, 첫 메시지는 user, 같은 역할 연속은 합친다. */
export const prepareMessages = (turns: ChatTurn[]): ChatTurn[] | undefined => {
  // 클라이언트가 보낸 이력은 믿을 수 없다. 사용자 글은 500자, 이전 답은 1,200자까지만 받는다.
  const recent = turns.slice(-MAX_HISTORY_MESSAGES).map((turn) => ({
    role: turn.role,
    content: turn.content
      .trim()
      .slice(
        0,
        turn.role === 'user' ? MAX_INPUT_CHARS : MAX_ASSISTANT_HISTORY_CHARS,
      ),
  }));
  const last = recent.at(-1);
  if (!last || last.role !== 'user' || !last.content) return undefined;

  const merged: ChatTurn[] = [];
  for (const turn of recent) {
    if (!turn.content) continue;
    const prev = merged.at(-1);
    if (prev && prev.role === turn.role) prev.content += `\n${turn.content}`;
    else merged.push({ ...turn });
  }
  while (merged.length > 0 && merged[0].role !== 'user') merged.shift();
  return merged.length > 0 ? merged : undefined;
};

export const handleChat = async (
  request: Request,
  deps: ChatDeps,
): Promise<Response> => {
  const { config, store } = deps;
  if (!config) return json('disabled', {}, 503);
  if (!isAllowedOrigin(request)) {
    return json('reply', { error: 'forbidden_origin' }, 403);
  }
  if (!isJsonRequest(request)) {
    return json('reply', { error: 'unsupported_media_type' }, 415);
  }

  let parsedBody: z.infer<typeof bodySchema>;
  try {
    parsedBody = bodySchema.parse(await request.json());
  } catch {
    return json('reply', { error: 'invalid_body' }, 400);
  }
  const messages = prepareMessages(parsedBody.messages);
  if (!messages) return json('reply', { error: 'invalid_body' }, 400);
  if (parsedBody.messages.at(-1)?.content.trim().length === 0) {
    return json('reply', { error: 'invalid_body' }, 400);
  }

  const now = deps.now();
  const day = dayKey(now);
  const memberId = await deps.readMemberId();
  const ip = trustedClientIp(request, deps.ipSource);

  let anonCount = 0;
  if (!memberId) {
    const cookie = readTurnCookie(
      config.cookieSecret,
      readCookie(request, ZEROWONI_COOKIE_NAME),
      day,
    );
    // 서명이 안 맞는 쿠키(위조·변조)는 답을 주지 않고 로그인 카드로 돌린다.
    if (cookie.state === 'invalid' || cookie.count >= ANON_REPLY_LIMIT) {
      return json('login_required', {});
    }
    anonCount = cookie.count;
  }

  // 상한 자리를 먼저 잡는다(저장소에서 올리고 넘었으면 되돌린다). 호출이 실패하면 전부 되돌린다.
  const reserved: string[] = [];
  const refund = async () => {
    await Promise.all(reserved.map((key) => store.decrement(key, day)));
  };
  const reserve = async (key: string, cap: number): Promise<number | false> => {
    const count = await store.increment(key, day);
    if (count > cap) {
      await store.decrement(key, day);
      return false;
    }
    reserved.push(key);
    return count;
  };
  // 전체 상한이 찬 경우에만 남은 횟수 0 을 알린다(개인·IP 상한은 전체 남은 수와 상관없다).
  const limitResponse = async (everyone: boolean): Promise<Response> => {
    await refund();
    return json(
      'limit',
      { text: LIMIT_MESSAGE },
      200,
      everyone ? usageHeaders(deps, config.dailyMaxReplies, 0) : {},
    );
  };

  if (memberId) {
    if (!(await reserve(`member:${memberId}`, config.memberDailyMax))) {
      return limitResponse(false);
    }
  } else if (ip) {
    if (!(await reserve(`ip:${hashKeyPart(ip)}`, config.ipDailyMax))) {
      return limitResponse(false);
    }
  }
  const globalCount = await reserve('global', config.dailyMaxReplies);
  if (globalCount === false) return limitResponse(true);
  const remaining = Math.max(0, config.dailyMaxReplies - globalCount);

  const system = buildSystemPrompt(await deps.getSiteContext());
  const generator = deps.streamReply({
    system,
    messages,
    signal: request.signal,
  });

  // 첫 조각을 받은 뒤에야 응답을 연다(실패하면 쿠키 횟수도 올리지 않는다).
  let first: IteratorResult<string, void>;
  try {
    first = await generator.next();
  } catch {
    await refund();
    return json('reply', { text: ERROR_MESSAGE, failed: true });
  }
  // 빈 답은 모델을 이미 부른 것이라 상한 자리를 되돌리지 않는다.
  if (first.done) {
    return json('reply', { text: ERROR_MESSAGE, failed: true });
  }

  const encoder = new TextEncoder();
  const filter = new ReplyLinkFilter();
  let started = false;
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      // 허용 목록 밖 주소는 지우고, 모델이 답 앞에 공백을 붙여도 첫 줄이 밀리지 않게 한다.
      const write = (text: string) => {
        const out = started ? text : text.trimStart();
        if (!out) return;
        started = true;
        controller.enqueue(encoder.encode(out));
      };
      write(filter.push(first.value));
      try {
        for await (const chunk of generator) {
          write(filter.push(chunk));
        }
        write(filter.flush());
      } catch {
        write(filter.flush());
        controller.enqueue(encoder.encode(`\n\n${ERROR_MESSAGE}`));
      }
      controller.close();
    },
    async cancel() {
      await generator.return();
    },
  });

  const headers: Record<string, string> = {
    'Content-Type': 'text/plain; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Accel-Buffering': 'no',
    [KIND_HEADER]: 'reply',
    ...usageHeaders(deps, config.dailyMaxReplies, remaining),
  };
  const response = new Response(body, { status: 200, headers });
  if (!memberId) {
    response.headers.append(
      'Set-Cookie',
      turnCookieHeader(deps, config.cookieSecret, anonCount + 1, day),
    );
  }
  return response;
};

/** 패널 머리에 보여 줄 오늘 남은 답변 수(서버 공유 카운터 값). */
export const handleUsage = async (deps: ChatDeps): Promise<Response> => {
  const { config, store } = deps;
  if (!config) return json('disabled', {}, 503);
  const used = await store.get('global', dayKey(deps.now())).catch(() => 0);
  const remaining = Math.max(0, config.dailyMaxReplies - used);
  return json(
    'usage',
    {
      limit: config.dailyMaxReplies,
      ...(store.kind === 'rest' ? { remaining } : {}),
    },
    200,
    usageHeaders(deps, config.dailyMaxReplies, remaining),
  );
};
