import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createElement, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  detail: vi.fn(),
  qna: vi.fn(),
  room: vi.fn(),
  news: vi.fn(),
}));

// 각 상세가 공유 버튼에 어떤 표면·경로를 넘기는지만 본다. 누른 뒤 동작은 share-link.test.ts
vi.mock('@/components/common/share/share-button', () => ({
  default: ({ surface, path }: { surface: string; path?: string }) =>
    createElement('button', { 'data-share': `${surface} ${path}` }),
}));
vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('not found');
  },
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock(
  '@/features/community/model/use-community-detail-controller',
  async (original) => ({
    ...(await original<object>()),
    useCommunityDetailController: mocks.detail,
  }),
);
vi.mock(
  '@/features/community/model/use-community-qna-detail-controller',
  () => ({
    useCommunityQnaDetailController: mocks.qna,
  }),
);
vi.mock(
  '@/hooks/queries/community/use-community-room-hub-query',
  async (original) => ({
    ...(await original<object>()),
    useCommunityRoomDetailQuery: mocks.room,
    useCommunityRoomHubQuery: () => ({}),
  }),
);
vi.mock('@/api/endpoints/news/news.server', () => ({
  getNewsDetailInServer: mocks.news,
}));

import NewsDetailPage from '@/app/(public-seo)/(service-shell)/news/[newsId]/page';
import LockedArticleView from '@/app/(service)/insights/ui/locked-article-view';
import { ChallengeHeroSection } from '@/components/class/challenge/challenge-sections';
import ClassQnaMetaRow from '@/components/class/class-qna-meta-row';
import { CoworkHeroSection } from '@/components/class/cowork/cowork-hero-section';
import CommunityRoomDetailPage from '@/components/community/pages/community-room-detail-page';
import { ArticleTopActions } from '@/components/insights/article-top-actions';
import CommunityDetailPageClient from '@/features/community/ui/pages/community-detail-page-client';

const render = (element: ReactElement) =>
  renderToStaticMarkup(
    createElement(QueryClientProvider, { client: new QueryClient() }, element),
  );

const post = {
  id: 448,
  title: '글',
  board: 'free',
  content: [],
  createdAt: '1일 전',
  authorName: '글쓴이',
  authorMemberId: 1,
  viewCount: 1,
  commentCount: 0,
};

describe('게시물 상세의 공유 버튼', () => {
  beforeEach(() => {
    mocks.room.mockReturnValue({ data: undefined, isLoading: false });
  });

  it.each([
    ['비회원 티저', false],
    ['전체 열람', true],
  ])('커뮤니티 글(%s)에 있다', (_name, hasFullAccess) => {
    mocks.detail.mockReturnValue({
      state: {
        isResolved: true,
        hasFullAccess,
        isReadOnly: true,
        post: {
          ...post,
          access: hasFullAccess ? undefined : { mode: 'TEASER', roomId: 1 },
        },
      },
      actions: {},
      viewModel: { comments: [], commentCount: 0 },
    });
    expect(
      render(createElement(CommunityDetailPageClient, { postId: 448 })),
    ).toContain('data-share="community_post /community/448"');
  });

  it('방에 있다', () => {
    mocks.room.mockReturnValue({
      isLoading: false,
      data: {
        roomId: 1,
        name: '방',
        description: '',
        memberCount: 1,
        axisTags: [],
        stats: { postCount7d: 0, commentCount7d: 0 },
        membership: { state: 'NONE' },
      },
    });
    expect(
      render(createElement(CommunityRoomDetailPage, { roomId: 1 })),
    ).toContain('data-share="room_detail /community/rooms/1"');
  });

  it('소식에 있다', async () => {
    mocks.news.mockResolvedValue({
      newsId: 48,
      title: '소식',
      summary: '요약',
      sourceLabel: '출처',
      publishedAt: '2027-01-01T00:00:00+09:00',
      updatedAt: '2027-01-01T00:00:00+09:00',
      indexable: true,
    });
    const page = await NewsDetailPage({
      params: Promise.resolve({ newsId: '48' }),
    });
    expect(render(page)).toContain('data-share="news_detail /news/48"');
  });

  it('인사이트 글(직접 쓴 글·개념글 공통)과 잠긴 글에 있다', () => {
    expect(
      render(
        createElement(ArticleTopActions, {
          articleSlug: 'api-key',
          documentId: 'd1',
        }),
      ),
    ).toContain('data-share="insight_article /insights/api-key"');
    expect(
      render(
        createElement(LockedArticleView, {
          authDegraded: false,
          teaser: {
            slug: 'locked',
            documentId: 'd2',
            title: '잠김',
            teaser: '',
            unlockCost: 1,
          } as never,
        }),
      ),
    ).toContain('data-share="insight_article /insights/locked"');
  });

  it('수강생 질문 상세의 작성 정보 줄에 있다', () => {
    const html = render(
      createElement(ClassQnaMetaRow, {
        author: { nickname: '수강생', role: 'STUDENT' as never },
        createdLabel: '1월 1일',
        viewCount: 3,
      }),
    );
    expect(html).toContain('data-share="class_qna undefined"');
    expect(html).toContain('조회 3');
  });

  it('클래스 랜딩 두 곳에 있다', () => {
    expect(render(createElement(ChallengeHeroSection))).toContain(
      'data-share="class_detail /class/claude-code-challenge"',
    );
    expect(render(createElement(CoworkHeroSection))).toContain(
      'data-share="class_detail /class/claude-cowork"',
    );
  });
});
