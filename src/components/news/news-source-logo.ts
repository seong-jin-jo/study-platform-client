import type { HomeNewsItem } from '@/types/news/home-news';

export interface NewsSourceLogo {
  src: string;
  name: string;
}

// 소식 출처 회사 로고(회장 12-18 "토스면 토스로고같은거 목록에 박아서 신뢰").
// 수집 대상 4곳(scripts/ops/zeroone-news-daily/feeds.json)만 고정 이미지로 둔다.
const TOSS: NewsSourceLogo = { src: '/news/sources/toss.png', name: '토스' };
const NAVER: NewsSourceLogo = {
  src: '/news/sources/naver-d2.png',
  name: '네이버',
};
const KAKAO: NewsSourceLogo = {
  src: '/news/sources/kakao.png',
  name: '카카오',
};
const DAANGN: NewsSourceLogo = {
  src: '/news/sources/daangn.png',
  name: '당근',
};

const BY_DOMAIN: Record<string, NewsSourceLogo> = {
  'toss.tech': TOSS,
  'd2.naver.com': NAVER,
  'tech.kakao.com': KAKAO,
};

const BY_LABEL: Record<string, NewsSourceLogo> = {
  '토스 테크': TOSS,
  '네이버 D2': NAVER,
  '카카오 테크': KAKAO,
  // 당근 테크 블로그는 medium.com 에 있어서 도메인으로는 못 가린다.
  '당근 테크': DAANGN,
};

export function resolveNewsSourceLogo(
  item: Pick<HomeNewsItem, 'domain' | 'sourceLabel' | 'originalUrl'>,
): NewsSourceLogo | null {
  const domain = item.domain.replace(/^www\./, '').toLowerCase();
  if (BY_DOMAIN[domain]) return BY_DOMAIN[domain];
  if (BY_LABEL[item.sourceLabel]) return BY_LABEL[item.sourceLabel];
  if (
    domain === 'medium.com' &&
    /medium\.com\/daangn\//.test(item.originalUrl)
  ) {
    return DAANGN;
  }
  return null;
}
