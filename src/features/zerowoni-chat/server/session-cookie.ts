import { createHmac, timingSafeEqual } from 'node:crypto';

// 비로그인 방문자가 받은 답 수를 서버가 세는 쿠키.
// 값 = "<답 수>.<날짜 KST>.<서명>". 서명은 HMAC-SHA256(ZEROWONI_COOKIE_SECRET).
export const ZEROWONI_COOKIE_NAME = 'zerowoni_turns';
export const ZEROWONI_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24;

const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

/** 날짜 키(KST). 하루 상한과 쿠키 만료가 같은 기준을 쓴다. */
export const dayKey = (now: Date = new Date()): string =>
  new Date(now.getTime() + KST_OFFSET_MS).toISOString().slice(0, 10);

const sign = (secret: string, payload: string): string =>
  createHmac('sha256', secret).update(payload).digest('base64url');

export const createTurnCookieValue = (
  secret: string,
  count: number,
  day: string,
): string => {
  const payload = `${count}.${day}`;
  return `${payload}.${sign(secret, payload)}`;
};

/** 서명이 맞고 오늘 것이면 답 수, 위조·형식 오류면 invalid, 어제 것이면 0. */
export const readTurnCookie = (
  secret: string,
  value: string | undefined,
  today: string,
): { state: 'ok'; count: number } | { state: 'invalid' } => {
  if (!value) return { state: 'ok', count: 0 };
  const parts = value.split('.');
  if (parts.length !== 3) return { state: 'invalid' };
  const [countText, day, signature] = parts;
  if (!/^\d{1,4}$/.test(countText) || !/^\d{4}-\d{2}-\d{2}$/.test(day)) {
    return { state: 'invalid' };
  }
  const expected = Buffer.from(sign(secret, `${countText}.${day}`));
  const actual = Buffer.from(signature);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) {
    return { state: 'invalid' };
  }
  return { state: 'ok', count: day === today ? Number(countText) : 0 };
};
