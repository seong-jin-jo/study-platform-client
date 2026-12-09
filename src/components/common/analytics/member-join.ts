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
//
// 신규/기존 구분: 신규 회원 표시(JOIN_METHOD_KEY)는 OAuth 신규 회원 분기에서만 남긴다.
// 표시가 있을 때만 가입 3종을 보내고, 쓴 뒤에는 지운다. 표시가 없으면 기존 회원이 클래스 온보딩을
// 끝낸 것으로 보고 onboarding_complete 하나만 보낸다.
// 한계: 신규 회원 표시가 사라진 경우(다른 탭에서 OAuth 를 마친 경우, 브라우저 저장소 차단 등)는
// 진짜 신규 가입이어도 가입으로 안 잡히고 onboarding_complete 로 나간다.
const JOIN_METHOD_KEY = 'zero-one:member-join-method';
const JOIN_MEMBER_KEY_PREFIX = 'zero-one:member-join:';
const JOIN_SESSION_KEY = 'zero-one:member-join-session';
const ONBOARDING_MEMBER_KEY_PREFIX = 'zero-one:onboarding-complete:';
const ONBOARDING_SESSION_KEY = 'zero-one:onboarding-complete-session';

/** OAuth 신규 회원 분기에서만 부른다. 표시 값 = 가입 수단(모르면 unknown). */
export function rememberMemberJoinMethod(authVendor: string | undefined) {
  try {
    window.sessionStorage.setItem(JOIN_METHOD_KEY, authVendor || 'unknown');
  } catch {
    // 저장이 막히면 신규 표시가 없어 onboarding_complete 로 나간다(위 한계).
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
  const joinKey = memberId ? `${JOIN_MEMBER_KEY_PREFIX}${memberId}` : null;
  const onboardingKey = memberId
    ? `${ONBOARDING_MEMBER_KEY_PREFIX}${memberId}`
    : null;
  let method: string | null = null;
  try {
    const session = window.sessionStorage;
    const local = window.localStorage;
    // 이미 가입으로 보냈으면 어느 경로로도 다시 보내지 않는다.
    if (session.getItem(JOIN_SESSION_KEY)) return;
    if (joinKey && local.getItem(joinKey)) return;
    method = session.getItem(JOIN_METHOD_KEY);
    if (method) {
      session.removeItem(JOIN_METHOD_KEY);
      session.setItem(JOIN_SESSION_KEY, '1');
      if (joinKey) local.setItem(joinKey, '1');
    } else {
      if (session.getItem(ONBOARDING_SESSION_KEY)) return;
      if (onboardingKey && local.getItem(onboardingKey)) return;
      session.setItem(ONBOARDING_SESSION_KEY, '1');
      if (onboardingKey) local.setItem(onboardingKey, '1');
    }
  } catch {
    // 저장소 접근 불가: 중복 방지는 호출 지점의 단발성(완료 요청 ref)에 맡긴다. 표시도 못 읽으므로 기존 회원으로 본다.
  }

  window.dataLayer = window.dataLayer || [];
  if (!method) {
    (window.dataLayer as unknown[]).push({ event: 'onboarding_complete' });

    return;
  }
  (window.dataLayer as unknown[]).push({ event: 'member_join', method });
  trackGa4Event('signup_complete');
  // ID 를 못 구하면 trackSignUp 의 자체 중복 키가 서로 다른 가입을 막지 않도록 일회용 값을 넘긴다.
  trackSignUp(memberId ?? `session-${Date.now()}`);
}
