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
