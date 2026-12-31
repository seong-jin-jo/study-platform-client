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

  it('DATE-3 UTC 실행 환경에서도 시간대가 붙은 값은 한국 날짜로 보인다', () => {
    vi.stubEnv('TZ', 'UTC');
    expect(new Date().getTimezoneOffset()).toBe(0);
    expect(formatKoreaRelativeTime('2026-11-06T15:05:00Z')).toBe(
      '2026. 11. 7.',
    );
    expect(formatKoreaRelativeTime('2026-11-07T00:05:00+09:00')).toBe(
      '2026. 11. 7.',
    );
    expect(formatKoreaRelativeTime('2026-11-06T23:05:00')).toBe('2026. 11. 6.');
    vi.unstubAllEnvs();
  });

  it('DATE-4 UTC 실행 환경에서 날짜로 못 읽는 값은 그대로 돌려준다', () => {
    vi.stubEnv('TZ', 'UTC');
    expect(formatKoreaRelativeTime('날짜 없음')).toBe('날짜 없음');
    expect(formatKoreaRelativeTime('')).toBe('');
    vi.unstubAllEnvs();
  });
});
