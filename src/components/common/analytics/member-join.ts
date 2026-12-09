'use client';

import { getCookie } from '@/api/client/cookie';
import { getMemberId } from '@/api/endpoints/auth/auth';
import { AUTH_COOKIE_NAMES } from '@/features/auth/model/auth-cookie';
import { normalizeMemberId } from '@/features/auth/model/auth-session';
import { decodeJwt } from '@/utils/jwt';
import { trackSignUp } from './ad-conversions';
import { trackGa4Event } from './ga4-events';

// 회원가입 완료 계측. 가입 완료 = 온보딩 완료 API(complete) 성공.
// 한 번의 가입에서 세 이벤트가 정확히 1회씩 나간다:
//   ① member_join (GTM dataLayer 객체)  ② signup_complete (GA4)  ③ trackSignUp (Meta·카롯 CompleteRegistration, GA sign_up)
// 기존 회원 로그인 경로에서는 부르지 않는다.
//
// 중복 방지 키는 하나다: 회원 ID 를 알면 localStorage `zero-one:member-join:<ID>`(브라우저 영구),
// 모르면 sessionStorage 키(탭 세션). 같은 회원이 complete 를 두 번 타거나 새로고침해도 다시 나가지 않는다.
const JOIN_METHOD_KEY = 'zero-one:member-join-method';
const JOIN_MEMBER_KEY_PREFIX = 'zero-one:member-join:';
const JOIN_SESSION_KEY = 'zero-one:member-join-session';

/** OAuth 복귀 주소의 auth-vendor 는 곧 지워지므로 복귀 시점에 탭 세션으로 넘겨 둔다. */
export function rememberMemberJoinMethod(authVendor: string | undefined) {
  try {
    if (authVendor) window.sessionStorage.setItem(JOIN_METHOD_KEY, authVendor);
  } catch {
    // 저장이 막히면 method 는 unknown 으로 나간다.
  }
}

/**
 * complete 성공 시점의 회원 ID. 응답(completed/completedAt)에는 없으므로
 * ① 액세스 토큰 쿠키 클레임 → ② GET /auth/me 순으로 찾고, 둘 다 없으면 undefined.
 */
export async function resolveJoinedMemberId(): Promise<string | undefined> {
  try {
    const token = getCookie(AUTH_COOKIE_NAMES.ACCESS_TOKEN);
    const fromToken = token
      ? normalizeMemberId(decodeJwt(token)?.memberId)
      : undefined;
    if (fromToken) return fromToken;
    const me = await getMemberId();

    return normalizeMemberId(me?.memberId);
  } catch {
    return undefined;
  }
}

export function trackSignupComplete(memberId?: string) {
  if (typeof window === 'undefined') return;
  const memberKey = memberId ? `${JOIN_MEMBER_KEY_PREFIX}${memberId}` : null;
  let method = 'unknown';
  try {
    if (window.sessionStorage.getItem(JOIN_SESSION_KEY)) return;
    if (memberKey && window.localStorage.getItem(memberKey)) return;
    method = window.sessionStorage.getItem(JOIN_METHOD_KEY) || 'unknown';
    window.sessionStorage.setItem(JOIN_SESSION_KEY, '1');
    if (memberKey) window.localStorage.setItem(memberKey, '1');
  } catch {
    // 저장소 접근 불가: 중복 방지는 호출 지점의 단발성(완료 요청 ref)에 맡긴다.
  }

  window.dataLayer = window.dataLayer || [];
  (window.dataLayer as unknown[]).push({ event: 'member_join', method });
  trackGa4Event('signup_complete');
  // ID 를 못 구하면 trackSignUp 의 자체 중복 키가 서로 다른 가입을 막지 않도록 일회용 값을 넘긴다.
  trackSignUp(memberId ?? `session-${Date.now()}`);
}
