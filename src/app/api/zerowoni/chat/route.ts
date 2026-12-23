import { AUTH_COOKIE_NAMES } from '@/features/auth/model/auth-cookie';
import { createAnthropicStreamReply } from '@/features/zerowoni-chat/server/anthropic-reply';
import {
  type ChatDeps,
  handleChat,
  handleUsage,
} from '@/features/zerowoni-chat/server/chat-handler';
import { readZerowoniConfig } from '@/features/zerowoni-chat/server/config';
import { verifyMemberId } from '@/features/zerowoni-chat/server/member-verify';
import { getSiteContext } from '@/features/zerowoni-chat/server/site-context';
import { getSharedUsageStore } from '@/features/zerowoni-chat/server/usage-store';
import { getServerCookie } from '@/utils/server-cookie';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
// 스트리밍 답이 길어져도 서버리스 기본 제한에 끊기지 않게 한다.
export const maxDuration = 60;

const buildDeps = (): ChatDeps => {
  const config = readZerowoniConfig();

  return {
    config,
    store: getSharedUsageStore(),
    now: () => new Date(),
    // 회원 여부는 액세스 토큰 쿠키를 백엔드(/api/v1/auth/me)가 검증한 결과만 믿는다.
    // 요청 헤더(세션 덮어쓰기 헤더 포함)와 서명 없는 JWT 디코드는 쓰지 않는다.
    readMemberId: async () =>
      verifyMemberId({
        accessToken: await getServerCookie(AUTH_COOKIE_NAMES.ACCESS_TOKEN),
        apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL,
      }),
    getSiteContext,
    streamReply: (args) => {
      if (!config) throw new Error('zerowoni disabled');
      return createAnthropicStreamReply(config)(args);
    },
    secureCookie: process.env.NODE_ENV === 'production',
    // Vercel 에서는 Vercel 이 덮어쓰는 헤더를, 그 밖(Cloudflare 앞단의 테스트 서버)은 cf-connecting-ip 를 믿는다.
    ipSource: process.env.VERCEL ? 'vercel' : 'cloudflare',
  };
};

export async function POST(request: Request): Promise<Response> {
  return handleChat(request, buildDeps());
}

/** 패널 머리의 "오늘 남은 답변" 값. */
export async function GET(): Promise<Response> {
  return handleUsage(buildDeps());
}
