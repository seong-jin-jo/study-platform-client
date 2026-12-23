import type { HomeNewsSourceType, NewsSnsPost } from '@/types/news/home-news';

export interface NewsDetail {
  newsId: number;
  title: string;
  summary: string;
  /** 제로원이 쓴 해설. 평문이고 문단은 빈 줄로 나뉜다. */
  commentary: string | null;
  imageUrl: string | null;
  domain: string;
  originalUrl: string;
  sourceLabel: string;
  sourceType: HomeNewsSourceType;
  publishedAt: string;
  updatedAt: string;
  helpfulCount: number;
  commentCount: number;
  /** 우리 해설이 있어 검색에 내보낼 수 있는 소식인가. */
  indexable: boolean;
  /** X·Threads 글이면 원문 카드 데이터. 아니면 null(옛 백엔드 응답에는 없다). */
  snsPost?: NewsSnsPost | null;
}

export interface NewsPage {
  items: NewsDetail[];
  page: number;
  size: number;
  totalElements: number;
  hasNext: boolean;
}
