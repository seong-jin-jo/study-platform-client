import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AUTH_ROLE_IDS, AUTH_SESSION_STATES } from '@/types/auth/domain';
import {
  resolveTokenBackedSession,
  shouldAttemptSessionRecovery,
} from './auth-session';

describe('resolveTokenBackedSession', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-04-01T00:00:00.000Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('treats an expired access token as anonymous by default', () => {
    const session = resolveTokenBackedSession({
      accessToken: 'expired-token',
      memberId: '777',
      decodedToken: {
        exp: Math.floor((Date.now() - 40_000) / 1000),
        memberId: 123,
        roleIds: [AUTH_ROLE_IDS.MEMBER],
      },
    });

    expect(session).toMatchObject({
      sessionState: AUTH_SESSION_STATES.ANONYMOUS,
      resolvedMemberId: undefined,
      cookieMemberId: '777',
      decodedMemberId: '123',
      isGuestToken: false,
      isExpiredToken: true,
    });
  });

  it('keeps expired-but-recoverable member tokens in authenticated-member state', () => {
    const session = resolveTokenBackedSession({
      accessToken: 'expired-token',
      memberId: '999',
      decodedToken: {
        exp: Math.floor((Date.now() - 40_000) / 1000),
        memberId: 123,
        roleIds: [AUTH_ROLE_IDS.MEMBER],
      },
      allowExpiredTokenRecovery: true,
    });

    expect(session).toMatchObject({
      sessionState: AUTH_SESSION_STATES.AUTHENTICATED_MEMBER,
      resolvedMemberId: '123',
      cookieMemberId: '999',
      decodedMemberId: '123',
      isGuestToken: false,
      isExpiredToken: true,
    });
  });

  it('keeps guest tokens in pending-signup state even during expired-token recovery', () => {
    const session = resolveTokenBackedSession({
      accessToken: 'guest-token',
      decodedToken: {
        exp: Math.floor((Date.now() - 40_000) / 1000),
        roleIds: [AUTH_ROLE_IDS.GUEST],
      },
      allowExpiredTokenRecovery: true,
    });

    expect(session).toMatchObject({
      sessionState: AUTH_SESSION_STATES.PENDING_SIGNUP,
      resolvedMemberId: undefined,
      isGuestToken: true,
      isExpiredToken: true,
    });
  });

  it('keeps tokens inside the clock-skew buffer out of immediate expiry', () => {
    const session = resolveTokenBackedSession({
      accessToken: 'near-expiry-token',
      decodedToken: {
        exp: Math.floor((Date.now() - 20_000) / 1000),
        memberId: 456,
        roleIds: [AUTH_ROLE_IDS.MEMBER],
      },
      allowExpiredTokenRecovery: true,
    });

    expect(session).toMatchObject({
      sessionState: AUTH_SESSION_STATES.AUTHENTICATED_MEMBER,
      resolvedMemberId: '456',
      isExpiredToken: false,
    });
  });
});

describe('shouldAttemptSessionRecovery', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-04-01T00:00:00.000Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  // REG-05: 비회원(또는 첫 마운트부터 이미 만료된 낡은 쿠키만 남은 세션)이
  // 페이지를 새로 열 때마다 GET /auth/access-token/refresh가 400을 반환하며
  // 콘솔을 오염시키던 회귀. 이 탭에서 유효한 토큰을 확인한 적이 없다면
  // 갱신 요청 자체를 보내지 않아야 한다.
  it('does not attempt recovery for an anonymous session', () => {
    expect(
      shouldAttemptSessionRecovery({
        sessionState: AUTH_SESSION_STATES.ANONYMOUS,
        tokenExpiryAt: undefined,
        hasConfirmedLiveToken: false,
        leadMs: 10_000,
      }),
    ).toBe(false);
  });

  it('does not attempt recovery when the token is already expired at first mount and no live token was ever confirmed', () => {
    expect(
      shouldAttemptSessionRecovery({
        sessionState: AUTH_SESSION_STATES.AUTHENTICATED_MEMBER,
        tokenExpiryAt: Date.now() - 60_000,
        hasConfirmedLiveToken: false,
        leadMs: 10_000,
      }),
    ).toBe(false);
  });

  it('attempts recovery for an already-expired token once a live token was confirmed in this tab', () => {
    expect(
      shouldAttemptSessionRecovery({
        sessionState: AUTH_SESSION_STATES.AUTHENTICATED_MEMBER,
        tokenExpiryAt: Date.now() - 60_000,
        hasConfirmedLiveToken: true,
        leadMs: 10_000,
      }),
    ).toBe(true);
  });

  it('attempts recovery for a still-valid token nearing expiry within the lead window', () => {
    expect(
      shouldAttemptSessionRecovery({
        sessionState: AUTH_SESSION_STATES.AUTHENTICATED_MEMBER,
        tokenExpiryAt: Date.now() + 5_000,
        hasConfirmedLiveToken: false,
        leadMs: 10_000,
      }),
    ).toBe(true);
  });

  it('does not attempt recovery for a still-valid token outside the lead window', () => {
    expect(
      shouldAttemptSessionRecovery({
        sessionState: AUTH_SESSION_STATES.AUTHENTICATED_MEMBER,
        tokenExpiryAt: Date.now() + 60_000,
        hasConfirmedLiveToken: false,
        leadMs: 10_000,
      }),
    ).toBe(false);
  });

  it('does not attempt recovery when there is no decodable token expiry', () => {
    expect(
      shouldAttemptSessionRecovery({
        sessionState: AUTH_SESSION_STATES.PENDING_SIGNUP,
        tokenExpiryAt: undefined,
        hasConfirmedLiveToken: true,
        leadMs: 10_000,
      }),
    ).toBe(false);
  });
});
