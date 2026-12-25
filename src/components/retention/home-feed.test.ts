import { createRequire } from 'node:module';
import { getByRole, queryByRole } from '@testing-library/dom';
import { act, createElement, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import HomeFeedHero from '@/components/home/home-feed-hero';
import {
  GuestHomeFeedBody,
  HomeFeedBody,
} from '@/components/retention/home-feed';
import type { CommunityPostFeedResponse } from '@/types/community/post';
import type { CommunityRoomSummary } from '@/types/community/room-hub';
import type {
  HomeFeed as HomeFeedData,
  PublicHomeFeed,
} from '@/types/retention/contracts';

const require = createRequire(import.meta.url);
const { JSDOM } = require('jsdom') as {
  JSDOM: new (
    html: string,
    options: { url: string },
  ) => { window: Window & typeof globalThis };
};

vi.mock('next/image', () => ({
  default: ({ fill: _fill, ...props }: Record<string, unknown>) =>
    createElement('img', props),
}));
vi.mock('next/link', () => ({
  default: ({ children, ...props }: Record<string, unknown>) =>
    createElement('a', props, children as never),
}));
vi.mock('@/components/auth/modals/login-modal', () => ({
  default: ({ openTrigger }: { openTrigger: ReactElement }) => openTrigger,
}));
vi.mock('@/components/common/cards/home-feed-card', () => ({
  default: ({ children, ...props }: Record<string, unknown>) =>
    createElement('article', props, children as never),
  formatHomeFeedTime: () => '방금 전',
  HomeFeedCommunityPostCard: ({
    data,
  }: {
    data: { href: string; title: string };
  }) => createElement('a', { href: data.href }, data.title),
  HomeFeedInsightCard: ({ data }: { data: { title: string } }) =>
    createElement('article', null, data.title),
}));
vi.mock('@/components/home/home-hero-banner', () => ({
  default: () => createElement('div', null, '배너'),
}));
vi.mock('@/hooks/common/use-intersection-observer', () => ({
  useIntersectionObserver: () => ({ current: null }),
}));
vi.mock('@/features/auth/model/use-auth', () => ({
  useAuthReady: () => ({ isAuthReady: true, isHydrated: true }),
}));
vi.mock('@/hooks/queries/retention/use-retention-queries', () => ({
  useHomeFeedQuery: vi.fn(),
  useUnifiedSearchQuery: vi.fn(),
}));
const insightArticles = vi.hoisted(() => ({
  current: [] as Record<string, unknown>[],
}));
vi.mock('@/hooks/queries/insights/use-insight-articles', () => ({
  useInsightArticles: () => ({
    articles: insightArticles.current,
    isLoaded: false,
  }),
}));
vi.mock('@/hooks/queries/news/use-news-commentary-line', () => ({
  useNewsCommentaryLine: () => null,
}));
const homeNewsQuery = vi.hoisted(() => ({
  current: {} as Record<string, unknown>,
}));
vi.mock('@/hooks/queries/news/use-home-news-query', () => ({
  useHomeNewsQuery: () => ({
    data: { available: false },
    isPending: false,
    isError: false,
    refetch: vi.fn(),
    ...homeNewsQuery.current,
  }),
}));

const createPost = (postId: number, title: string) => ({
  postId,
  revision: 1,
  board: '업무 자동화',
  title,
  excerpt: `${title}의 본문 요약`,
  previewImageUrl: null,
  previewImageAlt: null,
  author: {
    memberId: 7,
    name: '수연',
    profileImageUrl: null,
    role: null,
  },
  stats: { viewCount: 91, likeCount: 38, commentCount: 2 },
  viewer: { isAuthenticated: false, canEdit: false, canDelete: false },
  createdAt: '2026-08-20T09:00:00+09:00',
  updatedAt: '2026-08-20T09:00:00+09:00',
});

const postFeed: CommunityPostFeedResponse = {
  popularItems: [createPost(102, '가장 많이 도움된 글')],
  items: [
    createPost(101, '오늘 올라온 새 글'),
    createPost(103, '두 번째로 올라온 새 글'),
  ],
  page: 1,
  size: 5,
  totalElements: 2,
  totalPages: 1,
  hasNext: false,
  hasPrevious: false,
  totalPostCount: 2,
};

const publicFeed: PublicHomeFeed = {
  topInsights: [
    {
      id: 1,
      board: '첫 시작',
      title: '처음 만든 사람의 기록',
      excerpt: '첫 기록 요약',
      viewCount: 24,
    },
  ],
  activeRooms: [],
  newMembersWeek: { total: 0, byInterest: [] },
  hotQuestions: [],
};

const memberFeed: HomeFeedData = {
  userName: '수연',
  streak: {
    count: 2,
    todayCompleted: false,
    atRisk: false,
    nextMilestone: 3,
  },
  continueReading: null,
  myRooms: [],
  communityToday: null,
  newMembersWeek: { total: 0, byInterest: [] },
  discoveryFeed: {
    sort: 'NEW',
    items: [],
    nextCursor: null,
  },
};

const memberFeedWithRecommendations: HomeFeedData = {
  ...memberFeed,
  discoveryFeed: {
    ...memberFeed.discoveryFeed,
    items: [
      ...Array.from({ length: 5 }, (_, index) => ({
        type: 'COMMUNITY_POST' as const,
        id: `post:${index + 1}`,
        roomId: index + 1,
        title: `회원 글 ${index + 1}`,
        excerpt: '회원 글 요약',
        stats: { viewCount: 1, commentCount: 0, helpfulCount: 0 },
      })),
      {
        type: 'INSIGHT_ARTICLE',
        id: 'insight:1',
        documentId: 'insight-1',
        slug: 'recommended-insight',
        title: '추천 인사이트',
        excerpt: '추천 인사이트 요약',
        stats: { viewCount: 2, helpfulCount: 1 },
      },
    ],
  },
};

function renderMarkup(element: ReactElement) {
  const markup = renderToStaticMarkup(element);
  return new JSDOM(`<!doctype html><html><body>${markup}</body></html>`, {
    url: 'http://localhost',
  }).window.document.body;
}

async function renderInDom(element: ReactElement) {
  const dom = new JSDOM('<!doctype html><html><body></body></html>', {
    url: 'http://localhost',
  });

  vi.stubGlobal('window', dom.window);
  vi.stubGlobal('document', dom.window.document);
  vi.stubGlobal('navigator', dom.window.navigator);
  vi.stubGlobal('HTMLElement', dom.window.HTMLElement);
  vi.stubGlobal('Element', dom.window.Element);
  vi.stubGlobal('Node', dom.window.Node);
  vi.stubGlobal('Event', dom.window.Event);
  vi.stubGlobal('MouseEvent', dom.window.MouseEvent);
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);

  const container = dom.window.document.createElement('div');
  dom.window.document.body.append(container);
  const { createRoot } = await import('react-dom/client');
  const root = createRoot(container);
  await act(async () => root.render(element));

  return { container, root };
}

const readyNews = {
  available: true,
  content: {
    enabled: true,
    bundles: [
      {
        bundleIndex: 0,
        featuredNewsId: null,
        featuredHeading: null,
        items: [
          {
            newsId: 15,
            title: '맨 위에 보일 소식',
            summary: '요약',
            domain: 'toss.tech',
            originalUrl: 'https://toss.tech/article/1',
            sourceLabel: '토스 테크',
            sourceType: 'OPS_PICK',
            publishedAt: '2026-12-18T09:00:00+09:00',
            helpfulCount: 0,
            commentCount: 0,
            myHelpful: false,
            imageUrl: 'https://static.toss.im/cover.png',
            hasDetail: true,
          },
        ],
      },
    ],
    more: { items: [], remaining: 0 },
  },
};

describe('home news lead slot', () => {
  afterEach(() => {
    homeNewsQuery.current = {};
  });

  const guestText = () =>
    renderMarkup(
      createElement(GuestHomeFeedBody, { postFeed, publicFeed, roomLimit: 3 }),
    ).textContent ?? '';

  it('묶음 상자 없이 소식 카드를 피드 안에 두고 /news 입구를 한 번 보인다', () => {
    homeNewsQuery.current = { data: readyNews };
    const body = renderMarkup(
      createElement(GuestHomeFeedBody, { postFeed, publicFeed, roomLimit: 3 }),
    );
    const text = body.textContent ?? '';

    expect(text).not.toContain('최근 IT 소식');
    expect(text).toContain('맨 위에 보일 소식');
    expect(
      body.querySelectorAll('[data-testid="home-news-more"]'),
    ).toHaveLength(1);
  });

  it('갱신이 실패해도 보이던 소식을 오류로 바꾸지 않고, 처음부터 실패하면 알린다', () => {
    homeNewsQuery.current = { data: readyNews, isError: true };
    expect(guestText()).toContain('맨 위에 보일 소식');

    homeNewsQuery.current = { data: undefined, isError: true };
    expect(guestText()).toContain('소식을 불러오지 못했어요');
  });

  it('소식이 하나도 없으면 맨 위에 빈 칸을 만들지 않는다', () => {
    homeNewsQuery.current = {
      data: {
        available: true,
        content: { ...readyNews.content, bundles: [] },
      },
    };
    expect(guestText()).not.toContain('소식 더 보기');
  });
});

describe('public home feed design parity', () => {
  it('renders all guest-only blocks and omits member-only controls', () => {
    insightArticles.current = [
      {
        documentId: 'a1',
        slug: 'owner-article',
        title: '직접 쓴 글',
        topic: '운영',
      },
    ];
    const body = renderMarkup(
      createElement(GuestHomeFeedBody, {
        postFeed,
        publicFeed,
        roomLimit: 3,
      }),
    );

    // 비회원 소개 영역(GuestIntroCard)은 회장 결정(2026-08-24)으로 제거됐다.
    // 가입 진입점은 헤더의 "카카오로 시작" 버튼(home-header-client.tsx)이
    // 별도로 담당하므로 여기서는 그 영역이 더 이상 없다는 것만 확인한다.
    expect(body.textContent).not.toContain('여기는 뭐 하는 곳인가요');
    expect(body.textContent).toContain('지금 뜨는 글');
    expect(body.textContent).toContain('새 글');
    expect(body.textContent).toContain('많이 도움된 글');
    expect(body.textContent).toContain('인사이트');
    expect(body.textContent).toContain('입장한 방');
    expect(body.textContent).toContain('0/3');
    expect(body.textContent).not.toContain('내 활동');
    expect(body.textContent).not.toContain('내 방 글만');
    expect(body.textContent).not.toContain('Top');
    expect(
      queryByRole(body, 'link', { name: '오늘 올라온 새 글' }),
    ).not.toBeNull();
    expect(body.textContent).toContain('두 번째로 올라온 새 글');
    expect(
      body.querySelector('a[href="/insights/owner-article"]'),
    ).not.toBeNull();
    insightArticles.current = [];
  });

  it('renders the approved empty state when the public post list has no rows', () => {
    const body = renderMarkup(
      createElement(GuestHomeFeedBody, {
        postFeed: {
          ...postFeed,
          items: [],
          popularItems: [],
          totalElements: 0,
          totalPages: 0,
          totalPostCount: 0,
        },
        publicFeed,
        roomLimit: 3,
      }),
    );

    expect(body.textContent).toContain('아직 올라온 글이 없어요');
    expect(body.textContent).toContain(
      '방에 정착하면 그 방 사람들의 글이 여기에 먼저 보여요.',
    );
    expect(queryByRole(body, 'link', { name: '방 둘러보기' })).not.toBeNull();
  });

  it('switches the guest list to the popular public feed', async () => {
    const { container, root } = await renderInDom(
      createElement(GuestHomeFeedBody, {
        postFeed,
        publicFeed,
        roomLimit: 3,
      }),
    );

    expect(container.textContent).toContain('오늘 올라온 새 글');
    const popularButton = getByRole(container, 'button', {
      name: '많이 도움된 글',
    });
    await act(async () => popularButton.click());
    expect(container.textContent).toContain('가장 많이 도움된 글');

    await act(async () => root.unmount());
  });

  it('preserves the member-only activity rail and Top filter', () => {
    const body = renderMarkup(
      createElement(HomeFeedBody, {
        feed: memberFeed,
        sort: 'NEW',
        onSortChange: vi.fn(),
        hasNextPage: false,
        isFetchingNextPage: false,
        onLoadMore: vi.fn(),
      }),
    );

    expect(body.textContent).toContain('내 활동');
    expect(body.textContent).toContain('Top');
    expect(body.textContent).not.toContain('여기는 뭐 하는 곳인가요');
    expect(body.textContent).not.toContain('입장한 방0/3');
  });

  it('renders an in-feed ad between posts, keeps the rail recommendation and one external home ad', () => {
    const body = renderMarkup(
      createElement(HomeFeedBody, {
        feed: memberFeedWithRecommendations,
        sort: 'NEW',
        onSortChange: vi.fn(),
        hasNextPage: false,
        isFetchingNextPage: false,
        onLoadMore: vi.fn(),
      }),
    );

    expect(
      body.querySelectorAll('[data-testid="home-recommendation-slot"]'),
    ).toHaveLength(1);
    expect(
      body.querySelectorAll('[data-testid="ad-slot-home-feed"]'),
    ).toHaveLength(1);
    expect(
      body
        .querySelector('.home-sticky-rail')
        ?.querySelectorAll('[data-testid="ad-slot-home-feed"]'),
    ).toHaveLength(0);
    expect(body.querySelectorAll('[data-testid="home-ad-slot"]')).toHaveLength(
      1,
    );
    expect(
      body
        .querySelector('.home-sticky-rail')
        ?.querySelectorAll('[data-testid="home-recommendation-slot"]'),
    ).toHaveLength(1);
    // 글 목록이 비어 있으면 오른쪽 인사이트 칸에는 글 제목이 없다.
    expect(
      body.querySelectorAll(
        '[data-testid="home-insight-rail"] a[href^="/insights/"]',
      ),
    ).toHaveLength(0);
  });

  it('hides the external home ad while search results are open', () => {
    const body = renderMarkup(
      createElement(HomeFeedHero, { searchQuery: '테스트' }),
    );

    expect(body.querySelector('[data-testid="home-ad-slot"]')).toBeNull();
  });
});

const recommendedRoom = (
  roomId: number,
  name: string,
  memberCount: number,
): CommunityRoomSummary =>
  ({
    roomId,
    name,
    description: `${name} 소개 첫 줄\n둘째 줄`,
    memberCount,
    newPostsToday: 0,
    membership: { state: 'NONE', canJoin: true },
  }) as unknown as CommunityRoomSummary;

describe('REC-ROOM 빈 방 상태는 인기 방 추천', () => {
  const rooms = [
    recommendedRoom(16, '일단 깔아는 봤습니다', 9),
    recommendedRoom(17, '자동화 여러 개 굴리는 중', 8),
  ];

  it('REC-ROOM-101 비회원 홈은 소속된 방 없음 대신 인기 방 이름·한 줄 설명·멤버 수·둘러보기를 보인다', () => {
    const body = renderMarkup(
      createElement(GuestHomeFeedBody, {
        postFeed,
        publicFeed,
        roomLimit: 3,
        recommendedRooms: rooms,
      }),
    );

    expect(body.textContent).toContain('0/3');
    expect(body.textContent).not.toContain('아직 소속된 방이 없어요');
    expect(body.textContent).toContain('일단 깔아는 봤습니다');
    expect(body.textContent).toContain('일단 깔아는 봤습니다 소개 첫 줄');
    expect(body.textContent).not.toContain('둘째 줄');
    expect(body.textContent).toContain('멤버 9명');
    const links = body.querySelectorAll('[data-testid="recommended-room"] a');
    expect(links).toHaveLength(2);
    expect(links[0]?.getAttribute('href')).toBe('/community/rooms/16');
  });

  it('REC-ROOM-102 추천할 방이 없으면 기존 안내 문구로 되돌아간다', () => {
    const body = renderMarkup(
      createElement(GuestHomeFeedBody, {
        postFeed,
        publicFeed,
        roomLimit: 3,
        recommendedRooms: [],
      }),
    );

    expect(body.textContent).toContain('아직 소속된 방이 없어요');
    expect(body.querySelector('[data-testid="recommended-rooms"]')).toBeNull();
  });

  it('REC-ROOM-103 방이 0개인 회원 홈도 인기 방을 보이고, 방이 있으면 추천하지 않는다', () => {
    const empty = renderMarkup(
      createElement(HomeFeedBody, {
        feed: memberFeed,
        sort: 'NEW',
        onSortChange: vi.fn(),
        hasNextPage: false,
        isFetchingNextPage: false,
        onLoadMore: vi.fn(),
        recommendedRooms: rooms,
      }),
    );
    expect(empty.textContent).toContain('아직 입장한 방이 없어요');
    expect(empty.textContent).toContain('멤버 8명');
    expect(
      empty.querySelectorAll('[data-testid="recommended-room"]'),
    ).toHaveLength(2);

    const joined = renderMarkup(
      createElement(HomeFeedBody, {
        feed: {
          ...memberFeed,
          myRooms: [
            {
              id: 3,
              badge: '바이브',
              goalLabel: '내 방',
              memberCount: 2,
              newPostsCount: 0,
            },
          ] as unknown as HomeFeedData['myRooms'],
        },
        sort: 'NEW',
        onSortChange: vi.fn(),
        hasNextPage: false,
        isFetchingNextPage: false,
        onLoadMore: vi.fn(),
        recommendedRooms: rooms,
      }),
    );
    expect(
      joined.querySelector('[data-testid="recommended-rooms"]'),
    ).toBeNull();
  });
});
