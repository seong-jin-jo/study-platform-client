import type { Header } from 'next/dist/lib/load-custom-routes';

/**
 * 테스트 사이트 응답에 붙이는 색인 금지 헤더.
 * robots.txt 로 막지 않는다. 크롤링을 막으면 구글이 noindex 를 읽지 못해
 * 이미 검색에 잡힌 테스트 주소가 빠지지 않는다.
 * 운영 주소가 실수로 걸리지 않도록 "운영이 아니면"이 아니라 테스트 호스트만 지목한다.
 */
export const STAGING_ROBOTS_HEADER: Header = {
  source: '/(.*)',
  has: [{ type: 'host', value: 'test\\.zeroone\\.it\\.kr' }],
  headers: [{ key: 'X-Robots-Tag', value: 'noindex' }],
};
