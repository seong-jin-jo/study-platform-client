// 서버 환경변수 읽기. 값은 로그·응답에 내보내지 않는다.

export const DEFAULT_MODEL = 'claude-haiku-5-5';
export const DEFAULT_DAILY_MAX_REPLIES = 100;
export const DEFAULT_IP_DAILY_MAX = 10;
export const DEFAULT_MEMBER_DAILY_MAX = 30;

export interface ZerowoniConfig {
  apiKey: string;
  cookieSecret: string;
  model: string;
  dailyMaxReplies: number;
  ipDailyMax: number;
  memberDailyMax: number;
}

const positiveInt = (raw: string | undefined, fallback: number): number => {
  const value = Number.parseInt(raw ?? '', 10);
  return Number.isFinite(value) && value > 0 ? value : fallback;
};

/** 키나 쿠키 비밀이 없거나 끔 스위치가 켜져 있으면 undefined(= 위젯 숨김). */
export const readZerowoniConfig = (
  env: Record<string, string | undefined> = process.env,
): ZerowoniConfig | undefined => {
  const apiKey = env.ANTHROPIC_API_KEY?.trim();
  const cookieSecret = env.ZEROWONI_COOKIE_SECRET?.trim();
  if (!apiKey || !cookieSecret) return undefined;
  if (env.ZEROWONI_ENABLED?.trim().toLowerCase() === 'false') return undefined;

  return {
    apiKey,
    cookieSecret,
    model: env.ZEROWONI_MODEL?.trim() || DEFAULT_MODEL,
    dailyMaxReplies: positiveInt(
      env.ZEROWONI_DAILY_MAX_REPLIES,
      DEFAULT_DAILY_MAX_REPLIES,
    ),
    ipDailyMax: positiveInt(env.ZEROWONI_IP_DAILY_MAX, DEFAULT_IP_DAILY_MAX),
    memberDailyMax: positiveInt(
      env.ZEROWONI_MEMBER_DAILY_MAX,
      DEFAULT_MEMBER_DAILY_MAX,
    ),
  };
};

export const isZerowoniEnabled = (): boolean =>
  readZerowoniConfig() !== undefined;
