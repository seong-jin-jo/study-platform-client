import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { formatKoreaRelativeTime } from './time';

describe('formatKoreaRelativeTime', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-31T12:00:00'));
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('DATE-1 30일부터는 원문 문자열이 아니라 날짜로 보인다', () => {
    expect(formatKoreaRelativeTime('2026-11-06T15:05:00')).toBe('2026. 11. 6.');
  });

  it('DATE-2 30일 미만은 지금처럼 n일 전이다', () => {
    expect(formatKoreaRelativeTime('2026-12-30T12:00:00')).toBe('1일 전');
  });
});
