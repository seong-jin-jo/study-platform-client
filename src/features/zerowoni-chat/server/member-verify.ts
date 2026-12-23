import { createHash } from 'node:crypto';

// 회원 판단은 클라이언트가 보낸 값이 아니라 백엔드가 토큰을 검증한 결과만 믿는다.
// (서명을 확인하지 않는 JWT 디코드나 클라이언트가 붙일 수 있는 세션 덮어쓰기 헤더는 쓰지 않는다.)

const VERIFY_PATH = '/api/v1/auth/me';
const TIMEOUT_MS = 3_000;
const CACHE_TTL_MS = 60_000;
const CACHE_MAX = 500;

const cache = new Map<string, { memberId: string; expires: number }>();

export interface VerifyMemberArgs {
  accessToken: string | undefined;
  apiBaseUrl: string | undefined;
  fetchImpl?: typeof fetch;
  now?: number;
}

/** 검증된 회원 번호. 토큰이 없거나 검증이 안 되면 undefined(= 비로그인으로 다룬다). */
export const verifyMemberId = async ({
  accessToken,
  apiBaseUrl,
  fetchImpl = fetch,
  now = Date.now(),
}: VerifyMemberArgs): Promise<string | undefined> => {
  const token = accessToken?.trim();
  if (!token || !apiBaseUrl) return undefined;

  const cacheKey = createHash('sha256').update(token).digest('hex');
  const hit = cache.get(cacheKey);
  if (hit && hit.expires > now) return hit.memberId;

  try {
    const response = await fetchImpl(
      `${apiBaseUrl.replace(/\/$/, '')}${VERIFY_PATH}`,
      {
        method: 'GET',
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
        signal: AbortSignal.timeout(TIMEOUT_MS),
      },
    );
    if (!response.ok) return undefined;
    const body = (await response.json()) as {
      content?: { memberId?: number | string };
    };
    const memberId = body.content?.memberId;
    if (memberId === undefined || memberId === null || memberId === '') {
      return undefined;
    }
    const value = String(memberId);
    if (cache.size >= CACHE_MAX) cache.clear();
    cache.set(cacheKey, { memberId: value, expires: now + CACHE_TTL_MS });
    return value;
  } catch {
    return undefined;
  }
};

export const resetMemberVerifyCacheForTest = (): void => cache.clear();
