import { KAKAO_CONSULT_URL } from './constants';

// 답 안에서 눌러서 갈 수 있게 두는 주소는 우리 도메인과 카톡 상담 주소뿐이다.
// 서버 출력 필터와 클라이언트 링크 변환이 같은 규칙을 쓴다.
const SITE_HOST = 'zeroone.it.kr';
const KAKAO = new URL(KAKAO_CONSULT_URL);

export const isAllowedLink = (raw: string): boolean => {
  const candidate = /^www\./i.test(raw) ? `https://${raw}` : raw;
  let url: URL;
  try {
    url = new URL(candidate);
  } catch {
    return false;
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return false;
  if (url.username || url.password) return false;
  const host = url.hostname.toLowerCase();
  if (host === SITE_HOST || host.endsWith(`.${SITE_HOST}`)) return true;
  return (
    host === KAKAO.hostname &&
    (url.pathname === KAKAO.pathname || url.pathname === `${KAKAO.pathname}/`)
  );
};
