export type HomeNewsSourceType = 'OPS_PICK' | 'MEMBER_SHARE' | 'GITHUB_RELEASE';

export type NewsSnsPlatform = 'X' | 'Threads';

/**
 * X·Threads 에서 수집한 글 원문. 본문(text)은 고치지 않은 그대로다.
 * 이 값이 있는 소식은 우리 소식 카드 대신 원문 카드로 보인다(summary 는 "제로원 한 줄").
 */
export interface NewsSnsPost {
  platform: NewsSnsPlatform;
  handle: string;
  displayName: string | null;
  avatarUrl: string | null;
  text: string;
  postUrl: string;
  postedAt: string | null;
  imageUrl: string | null;
  likeCount: number;
  repostCount: number;
  replyCount: number;
}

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
  /** X·Threads 글이면 원문 카드 데이터. 옛 백엔드 응답에는 없다. */
  snsPost?: NewsSnsPost | null;
  /** 운영자가 직접 고른 소식. 옛 백엔드 응답에는 아래 두 값이 없다. */
  pick?: boolean;
  /** 픽 소식 해설의 첫 문단. */
  pickComment?: string | null;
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
