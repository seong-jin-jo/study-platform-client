// @vitest-environment jsdom

import { beforeEach, describe, expect, it } from 'vitest';
import { rememberMemberJoinMethod, trackMemberJoin } from './member-join';

describe('member_join 가입 이벤트', () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    window.dataLayer = undefined;
  });

  it('가입 수단을 담은 객체를 dataLayer 에 한 번만 넣는다(두 번 불러도 1회)', () => {
    rememberMemberJoinMethod('KAKAO');
    trackMemberJoin();
    trackMemberJoin();

    expect(window.dataLayer).toEqual([
      { event: 'member_join', method: 'KAKAO' },
    ]);
  });

  it('가입 수단을 모르면 method 는 unknown 이다', () => {
    trackMemberJoin();

    expect(window.dataLayer).toEqual([
      { event: 'member_join', method: 'unknown' },
    ]);
  });

  it('가입 완료를 부르지 않으면(기존 회원 로그인) 아무것도 보내지 않는다', () => {
    rememberMemberJoinMethod('GOOGLE');

    expect(window.dataLayer).toBeUndefined();
  });
});
