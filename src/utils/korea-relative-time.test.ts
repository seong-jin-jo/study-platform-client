import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { formatKoreaRelativeTime } from './time';

// 화면은 UTC 서버(SSR)와 한국 브라우저에서 모두 그려진다. 두 곳의 결과가 같아야 한다.
describe.each([
  ['UTC', 0],
  ['Asia/Seoul', -540],
])('formatKoreaRelativeTime (TZ=%s)', (timeZone, offset) => {
  beforeEach(() => {
    vi.stubEnv('TZ', timeZone);
    vi.useFakeTimers();
    // 한국 시각 2026-12-31 12:00
    vi.setSystemTime(new Date('2026-12-31T12:00:00+09:00'));
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
  });

  it('DATE-0 실행 환경의 시간대가 바뀌어 있다', () => {
    expect(new Date().getTimezoneOffset()).toBe(offset);
  });

  it.each([
    ['2026-12-31T11:59:30', '방금 전'],
    ['2026-12-31T11:30:00', '30분 전'],
    ['2026-12-31T09:00:00', '3시간 전'],
    ['2026-12-31 09:00:00', '3시간 전'],
    ['2026-12-31T00:00:00Z', '3시간 전'],
    ['2026-12-31T09:00:00+09:00', '3시간 전'],
    ['2026-12-30T12:00:00', '1일 전'],
    ['2026-12-28', '3일 전'],
  ])('DATE-1 %s 는 %s', (input, expected) => {
    expect(formatKoreaRelativeTime(input)).toBe(expected);
  });

  it.each([
    ['2026-11-06T15:05:00', '2026. 11. 6.'],
    ['2026-11-06T23:05:00', '2026. 11. 6.'],
    ['2026-11-07T00:05:00', '2026. 11. 7.'],
    ['2026-11-06T15:05:00Z', '2026. 11. 7.'],
    ['2026-11-07T00:05:00+09:00', '2026. 11. 7.'],
    ['2026-11-06', '2026. 11. 6.'],
  ])('DATE-2 30일부터 %s 는 한국 날짜 %s', (input, expected) => {
    expect(formatKoreaRelativeTime(input)).toBe(expected);
  });

  it('DATE-3 날짜로 못 읽는 값은 그대로 돌려준다', () => {
    expect(formatKoreaRelativeTime('날짜 없음')).toBe('날짜 없음');
    expect(formatKoreaRelativeTime('')).toBe('');
  });
});
