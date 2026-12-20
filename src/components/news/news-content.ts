import type { NewsDetail } from '@/types/news/news';
import { SEO_CONFIG } from '@/utils/seo';

const DESCRIPTION_LENGTH = 155;

export const newsUrl = (newsId: number) =>
  `${SEO_CONFIG.baseUrl}/news/${newsId}`;

/** 해설 평문을 빈 줄 기준 문단으로 나눈다. 해설이 없으면 빈 배열. */
export const splitParagraphs = (value: string | null): string[] =>
  (value ?? '')
    .split(/\r?\n\s*\r?\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

/** 검색 결과와 구독 목록에 쓰는 설명. 우리 해설이 있으면 원문 요약보다 먼저 쓴다. */
export const newsDescription = (
  news: Pick<NewsDetail, 'commentary' | 'summary'>,
): string => {
  const text = (splitParagraphs(news.commentary)[0] ?? news.summary)
    .replace(/\s+/g, ' ')
    .trim();
  const characters = Array.from(text);
  return characters.length <= DESCRIPTION_LENGTH
    ? text
    : `${characters.slice(0, DESCRIPTION_LENGTH - 1).join('')}…`;
};

export const formatNewsDate = (value: string): string => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('ko-KR', {
    dateStyle: 'long',
    timeZone: 'Asia/Seoul',
  }).format(date);
};
