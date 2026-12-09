'use client';

// 회원가입 완료 계측(GTM). 가입 수단은 OAuth 복귀 주소의 auth-vendor 뿐인데
// 주소는 곧바로 지워지므로(scrub-oauth-redirect-url) 복귀 시점에 sessionStorage 로 넘겨 둔다.
// 가입 완료 = 온보딩 완료 API(complete) 성공. 기존 회원 로그인 경로에서는 부르지 않는다.
const JOIN_METHOD_KEY = 'zero-one:member-join-method';
const JOIN_SENT_KEY = 'zero-one:member-join-sent';

export function rememberMemberJoinMethod(authVendor: string | undefined) {
  try {
    if (authVendor) window.sessionStorage.setItem(JOIN_METHOD_KEY, authVendor);
  } catch {
    // 저장이 막히면 method 는 unknown 으로 나간다.
  }
}

/** 탭 세션에서 한 번만 보낸다. 가입 수단을 못 읽으면 'unknown'. */
export function trackMemberJoin() {
  if (typeof window === 'undefined') return;
  let method = 'unknown';
  try {
    if (window.sessionStorage.getItem(JOIN_SENT_KEY)) return;
    method = window.sessionStorage.getItem(JOIN_METHOD_KEY) || 'unknown';
    window.sessionStorage.setItem(JOIN_SENT_KEY, '1');
  } catch {
    // 저장소 접근 불가: 중복 방지는 호출 지점의 단발성(완료 요청 ref)에 맡긴다.
  }
  window.dataLayer = window.dataLayer || [];
  (window.dataLayer as unknown[]).push({ event: 'member_join', method });
}
