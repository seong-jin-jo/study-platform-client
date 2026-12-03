import {
  AUTH_ROLE_IDS,
  AUTH_SESSION_STATES,
  type AuthSessionState,
} from '@/types/auth/domain';

const MEMBER_ID_PATTERN = /^[1-9]\d*$/;
const ACCESS_TOKEN_EXPIRY_CLOCK_SKEW_MS = 30_000;

export interface TokenBackedDecodedLike {
  roleIds?: string[];
  exp?: number;
  memberId?: number | string | null;
}

export interface ResolvedTokenBackedSession {
  sessionState: AuthSessionState;
  resolvedMemberId?: string;
  cookieMemberId?: string;
  decodedMemberId?: string;
  isGuestToken: boolean;
  isExpiredToken: boolean;
}

const hasAccessToken = (
  accessToken: string | null | undefined,
): accessToken is string =>
  typeof accessToken === 'string' && accessToken.trim().length > 0;

export const normalizeMemberId = (
  memberId: number | string | null | undefined,
): string | undefined => {
  if (typeof memberId === 'number') {
    return Number.isInteger(memberId) && memberId > 0
      ? String(memberId)
      : undefined;
  }

  if (typeof memberId !== 'string') {
    return undefined;
  }

  const normalized = memberId.trim();

  return MEMBER_ID_PATTERN.test(normalized) ? normalized : undefined;
};

export const isAnonymousSessionState = (
  sessionState: AuthSessionState,
): boolean => sessionState === AUTH_SESSION_STATES.ANONYMOUS;

export const isPendingSignupSessionState = (
  sessionState: AuthSessionState,
): boolean => sessionState === AUTH_SESSION_STATES.PENDING_SIGNUP;

export const isAuthenticatedMemberSessionState = (
  sessionState: AuthSessionState,
): boolean => sessionState === AUTH_SESSION_STATES.AUTHENTICATED_MEMBER;

/**
 * 클라이언트가 액세스 토큰 갱신(refresh) 요청을 보내도 되는지 판단한다.
 *
 * REG-05 회귀: 비회원(또는 첫 마운트부터 이미 만료된 낡은 쿠키만 남은 세션)이
 * 페이지를 새로 열 때마다 이 가드가 없어서 `GET /auth/access-token/refresh`가
 * 매번 400을 반환하며 콘솔을 오염시켰다. 이 탭에서 한 번도 유효한 토큰을
 * 확인한 적이 없는 상태로 이미 만료된 토큰만 들고 있다면(첫 마운트에 죽은
 * 쿠키를 물려받은 경우), 갱신 가능성을 검증할 방법이 client에는 없으므로
 * (refresh 토큰은 httpOnly라 읽을 수 없음) 요청 자체를 보내지 않는다.
 *
 * 반대로 이 탭에서 이미 한 번 유효한 토큰을 관측한 적이 있다면(예: 로그인한
 * 사용자가 백그라운드에 오래 머물다 복귀), 만료 이후에도 갱신을 시도한다 —
 * 로그인 사용자의 기존 갱신 동작은 그대로 유지한다.
 */
export const shouldAttemptSessionRecovery = ({
  sessionState,
  tokenExpiryAt,
  hasConfirmedLiveToken,
  leadMs,
  now = Date.now(),
}: {
  sessionState: AuthSessionState;
  tokenExpiryAt: number | undefined;
  hasConfirmedLiveToken: boolean;
  leadMs: number;
  now?: number;
}): boolean => {
  if (isAnonymousSessionState(sessionState)) {
    return false;
  }

  if (typeof tokenExpiryAt !== 'number') {
    return false;
  }

  if (tokenExpiryAt <= now) {
    return hasConfirmedLiveToken;
  }

  return tokenExpiryAt - now <= leadMs;
};

export const toNumberMemberId = (
  memberId: number | string | null | undefined,
): number | undefined => {
  const normalized = normalizeMemberId(memberId);

  return normalized ? Number(normalized) : undefined;
};

const isExpiredDecodedToken = (
  decodedToken: TokenBackedDecodedLike | null | undefined,
): boolean =>
  typeof decodedToken?.exp !== 'number' ||
  decodedToken.exp * 1000 + ACCESS_TOKEN_EXPIRY_CLOCK_SKEW_MS <= Date.now();

export const resolveTokenBackedSession = ({
  accessToken,
  memberId,
  decodedToken,
  allowExpiredTokenRecovery = false,
}: {
  accessToken?: string | null;
  memberId?: number | string | null;
  decodedToken?: TokenBackedDecodedLike | null;
  allowExpiredTokenRecovery?: boolean;
}): ResolvedTokenBackedSession => {
  const cookieMemberId = normalizeMemberId(memberId);
  const decodedMemberId = normalizeMemberId(decodedToken?.memberId);
  const isGuestToken = Array.isArray(decodedToken?.roleIds)
    ? decodedToken.roleIds.includes(AUTH_ROLE_IDS.GUEST)
    : false;
  const isExpiredToken = isExpiredDecodedToken(decodedToken);

  if (!hasAccessToken(accessToken)) {
    return {
      sessionState: AUTH_SESSION_STATES.ANONYMOUS,
      resolvedMemberId: undefined,
      cookieMemberId,
      decodedMemberId,
      isGuestToken,
      isExpiredToken,
    };
  }

  if (isExpiredToken && !allowExpiredTokenRecovery) {
    return {
      sessionState: AUTH_SESSION_STATES.ANONYMOUS,
      resolvedMemberId: undefined,
      cookieMemberId,
      decodedMemberId,
      isGuestToken,
      isExpiredToken,
    };
  }

  if (isGuestToken) {
    // guest token은 깨진 세션이 아니라 가입 진행 상태다.
    // expired recovery 중에도 authenticated나 anonymous로 성급히 확정하지 않는다.
    return {
      sessionState: AUTH_SESSION_STATES.PENDING_SIGNUP,
      resolvedMemberId: undefined,
      cookieMemberId,
      decodedMemberId,
      isGuestToken,
      isExpiredToken,
    };
  }

  if (decodedMemberId) {
    return {
      sessionState: AUTH_SESSION_STATES.AUTHENTICATED_MEMBER,
      resolvedMemberId: decodedMemberId,
      cookieMemberId,
      decodedMemberId,
      isGuestToken,
      isExpiredToken,
    };
  }

  return {
    sessionState: AUTH_SESSION_STATES.ANONYMOUS,
    resolvedMemberId: undefined,
    cookieMemberId,
    decodedMemberId,
    isGuestToken,
    isExpiredToken,
  };
};
