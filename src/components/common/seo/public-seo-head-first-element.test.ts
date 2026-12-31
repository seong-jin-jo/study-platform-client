import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

// Next 는 이동 뒤 화면 조각의 첫 요소부터 형제를 따라가며 크기가 있는 요소를 찾아 그곳으로 스크롤한다.
// 그래서 렌더 결과의 맨 앞 요소 자체가 크기를 가진 블록인지 본다(소스 순서 검사로는 못 잡는다).
const stub = vi.hoisted(() => ({
  block: (name: string) => async () => {
    const { createElement } = await import('react');
    return { default: () => createElement('main', { 'data-stub': name }) };
  },
  post: {
    postId: 1,
    title: '글',
    publicSummaryText: '요약',
    canonicalPath: '/community/1',
    accessMode: 'FULL',
    publicBodyHtml: '<p>본문</p>',
    publishedAt: '2026-08-16T06:00:00+09:00',
    updatedAt: '2026-08-16T06:00:00+09:00',
    commentCount: 0,
    author: { nickname: '글쓴이' },
    sourceRoom: null,
  },
  room: {
    roomId: 1,
    canonicalPath: '/community/rooms/1',
    name: '방',
    description: '설명',
    posts: [],
  },
  question: {
    questionId: 1,
    canonicalPath: '/community/questions/1',
    title: '질문',
    contentHtml: '<p>본문</p>',
    answerCount: 0,
    answers: [],
    acceptedAnswer: null,
    createdAt: '2026-08-16T06:00:00+09:00',
    updatedAt: '2026-08-16T06:00:00+09:00',
    author: { name: '글쓴이' },
  },
  koan: {
    question: '물음',
    conceptSummary: '요약',
    modelAnswerMd: '답',
    answerCount: 1,
    publishedAt: '2026-08-16T06:00:00+09:00',
  },
  island: { name: '섬', articles: [] },
}));

vi.mock('@/api/endpoints/community/community-seo.server', () => ({
  getCommunitySeoDocumentInServer: async () => stub.post,
  getRoomSeoDocumentInServer: async () => stub.room,
  getQuestionSeoDocumentInServer: async () => stub.question,
}));
vi.mock('@/api/endpoints/seo/insight-seo.server', () => ({
  getKoanForSeo: async () => stub.koan,
  getIslandForSeoBySlug: async () => stub.island,
}));
vi.mock(
  '@/features/community/ui/pages/community-detail-page-client',
  stub.block('post'),
);
vi.mock(
  '@/features/community/ui/pages/community-qna-detail-page-client',
  stub.block('question'),
);
vi.mock(
  '@/components/community/pages/community-room-detail-page',
  stub.block('room'),
);
vi.mock('@/app/(service)/insights/ui/koan-detail', stub.block('koan'));
vi.mock('@/app/(service)/insights/ui/island-article-list', stub.block('land'));
vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('not found');
  },
}));

const pages = [
  [
    'community/[postId]',
    () => import('@/app/(public-seo)/(service-shell)/community/[postId]/page'),
    { postId: '1' },
  ],
  [
    'community/rooms/[roomId]',
    () =>
      import(
        '@/app/(public-seo)/(service-shell)/community/rooms/[roomId]/page'
      ),
    { roomId: '1' },
  ],
  [
    'community/questions/[questionId]',
    () =>
      import(
        '@/app/(public-seo)/(service-shell)/community/questions/[questionId]/page'
      ),
    { questionId: '1' },
  ],
  [
    'insights/koans/[koanId]',
    () =>
      import('@/app/(public-seo)/(service-shell)/insights/koans/[koanId]/page'),
    { koanId: '1' },
  ],
  [
    'insights/land/[slug]',
    () =>
      import('@/app/(public-seo)/(service-shell)/insights/land/[slug]/page'),
    { slug: 'a' },
  ],
] as const;

describe('상세 화면의 첫 요소', () => {
  it.each(
    pages,
  )('SCROLL-3 %s 의 렌더 첫 요소는 크기가 있다', async (_name, load, params) => {
    const Page = (await load()).default as (props: object) => Promise<never>;
    const html = renderToStaticMarkup(
      createElement(
        'x-root',
        null,
        await Page({
          params: Promise.resolve(params),
          searchParams: Promise.resolve({}),
        }),
      ),
    );
    // React 가 앞으로 올리는 head 태그는 화면 요소가 아니라 걷어 낸다.
    const body = html
      .slice(html.indexOf('<x-root>') + '<x-root>'.length)
      .replace(/^(<title>[\s\S]*?<\/title>|<(meta|link)[^>]*>)+/, '');
    const first = body.match(/^<([a-z0-9-]+)([^>]*)>/);

    expect(first).not.toBeNull();
    const [, tag, attributes] = first as RegExpMatchArray;
    expect(['script', 'style', 'meta', 'link', 'title']).not.toContain(tag);
    expect(attributes).not.toMatch(/\shidden(=|\s|$)/);
    expect(attributes).not.toMatch(/class="contents"/);
  });
});
