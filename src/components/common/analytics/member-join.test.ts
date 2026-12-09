import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  trackSignUp: vi.fn(),
  trackGa4Event: vi.fn(),
  getMemberId: vi.fn(),
  getCookie: vi.fn(),
}));

vi.mock('./ad-conversions', () => ({ trackSignUp: mocks.trackSignUp }));
vi.mock('./ga4-events', () => ({ trackGa4Event: mocks.trackGa4Event }));
vi.mock('@/api/endpoints/auth/auth', () => ({
  getMemberId: mocks.getMemberId,
}));
vi.mock('@/api/client/cookie', () => ({ getCookie: mocks.getCookie }));

import {
  rememberMemberJoinMethod,
  resolveJoinedMemberId,
  trackSignupComplete,
} from './member-join';

const jwtWith = (payload: object) =>
  `h.${btoa(JSON.stringify(payload))}.s`;

const memoryStorage = () => {
  const map = new Map<string, string>();

  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => void map.set(key, value),
    clear: () => map.clear(),
  };
};

describe('가입 완료 이벤트 3종', () => {
  let local = memoryStorage();

  beforeEach(() => {
    local = memoryStorage();
    vi.stubGlobal('window', {
      sessionStorage: memoryStorage(),
      localStorage: local,
    });
    Object.values(mocks).forEach((m) => m.mockReset());
  });

  it('가입 1건에 member_join·signup_complete·trackSignUp 이 각 1회, 두 번 불러도 각 1회', () => {
    rememberMemberJoinMethod('KAKAO');
    trackSignupComplete('900001');
    trackSignupComplete('900001');

    expect(window.dataLayer).toEqual([
      { event: 'member_join', method: 'KAKAO' },
    ]);
    expect(mocks.trackGa4Event).toHaveBeenCalledOnce();
    expect(mocks.trackGa4Event).toHaveBeenCalledWith('signup_complete');
    expect(mocks.trackSignUp).toHaveBeenCalledOnce();
    expect(mocks.trackSignUp).toHaveBeenCalledWith('900001');
  });

  it('새로고침(탭 세션 초기화)해도 같은 회원 ID 면 다시 나가지 않는다', () => {
    trackSignupComplete('900001');
    window.sessionStorage.clear();
    trackSignupComplete('900001');

    expect(window.dataLayer).toHaveLength(1);
    expect(mocks.trackSignUp).toHaveBeenCalledOnce();
  });

  it('회원 ID 를 모르면 method 는 unknown, 일회용 값으로 trackSignUp 을 한 번 부른다', () => {
    trackSignupComplete();
    trackSignupComplete();

    expect(window.dataLayer).toEqual([
      { event: 'member_join', method: 'unknown' },
    ]);
    expect(mocks.trackSignUp).toHaveBeenCalledOnce();
    expect(mocks.trackSignUp.mock.calls[0][0]).toMatch(/^session-\d+$/);
  });

  it('가입 완료를 부르지 않으면(기존 회원 로그인) 아무것도 보내지 않는다', () => {
    rememberMemberJoinMethod('GOOGLE');

    expect(window.dataLayer).toBeUndefined();
    expect(mocks.trackSignUp).not.toHaveBeenCalled();
    expect(mocks.trackGa4Event).not.toHaveBeenCalled();
  });

  it('회원 ID 는 토큰 클레임 → /auth/me 순으로 찾는다', async () => {
    mocks.getCookie.mockReturnValue(jwtWith({ memberId: 77 }));
    expect(await resolveJoinedMemberId()).toBe('77');
    expect(mocks.getMemberId).not.toHaveBeenCalled();

    mocks.getCookie.mockReturnValue(jwtWith({ memberId: null }));
    mocks.getMemberId.mockResolvedValue({ memberId: '88' });
    expect(await resolveJoinedMemberId()).toBe('88');

    mocks.getMemberId.mockRejectedValue(new Error('401'));
    expect(await resolveJoinedMemberId()).toBeUndefined();
  });
});
