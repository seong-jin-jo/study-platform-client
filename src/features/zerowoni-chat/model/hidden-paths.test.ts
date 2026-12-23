import { describe, expect, it } from 'vitest';
import { isZerowoniHiddenPath } from './hidden-paths';

describe('ZW-06 위젯 숨김 화면', () => {
  it.each([
    '/admin',
    '/admin/members',
    '/login',
    '/sign-up',
    '/onboarding',
    '/payment/success',
    '/class/vibe-intro/payment',
    '/class/vibe-intro/lesson/3',
  ])('%s 에서는 숨긴다', (path) => {
    expect(isZerowoniHiddenPath(path)).toBe(true);
  });

  it.each([
    '/',
    '/class',
    '/class/vibe-intro',
    '/community',
    '/insights',
    '/news/3',
  ])('%s 에서는 보인다', (path) => {
    expect(isZerowoniHiddenPath(path)).toBe(false);
  });
});
