export type HomeNewsSourceType = 'OPS_PICK' | 'MEMBER_SHARE' | 'GITHUB_RELEASE';

export interface HomeNewsItem {
  newsId: number;
  title: string;
  summary: string;
  domain: string;
  originalUrl: string;
  sourceLabel: string;
  sourceType: HomeNewsSourceType;
  publishedAt: string;
  helpfulCount: number;
  commentCount: number;
  myHelpful: boolean;
  // 소식 상세 API 가 없는 옛 백엔드 응답에는 아래 두 값이 없다.
  imageUrl?: string | null;
  hasDetail?: boolean;
}

export interface HomeNewsBundle {
  bundleIndex: number;
  featuredNewsId: number | null;
  featuredHeading: string | null;
  items: HomeNewsItem[];
}

export interface HomeNewsContent {
  enabled: boolean;
  bundles: HomeNewsBundle[];
  more: {
    items: HomeNewsItem[];
    remaining: number;
  };
}

export type HomeNewsResult =
  | { available: false }
  | { available: true; content: HomeNewsContent };
