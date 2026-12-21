import { describe, expect, it } from 'vitest';

import { CHALLENGE_HREF, isNavItemActive } from './header-nav';

describe('GNB 활성 표시', () => {
  const challenge = { href: CHALLENGE_HREF };
  const classItem = { href: '/class', excludePrefixes: [CHALLENGE_HREF] };

  it('1:1 챌린지 화면에서는 1:1 챌린지만 켜진다', () => {
    expect(isNavItemActive(CHALLENGE_HREF, challenge)).toBe(true);
    expect(isNavItemActive(CHALLENGE_HREF, classItem)).toBe(false);
  });

  it('일반 클래스 화면에서는 클래스만 켜진다', () => {
    expect(isNavItemActive('/class/abc', classItem)).toBe(true);
    expect(isNavItemActive('/class/abc', challenge)).toBe(false);
  });
});
