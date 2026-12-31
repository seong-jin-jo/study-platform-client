// @vitest-environment jsdom

import { act, Component, createElement, type ReactNode } from 'react';
import * as ReactDOM from 'react-dom';
import { createRoot } from 'react-dom/client';
import { beforeEach, describe, expect, it, vi } from 'vitest';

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

type FindDOMNode = (instance: Component) => Element | Text | null;

// Next 16 layout-router 가 이동 뒤 스크롤 대상을 고를 때 쓰는 것과 같은 함수다.
const findDOMNode = (instance: Component): Element | Text | null =>
  (
    ReactDOM as unknown as {
      __DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE: {
        findDOMNode: FindDOMNode;
      };
    }
  ).__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE.findDOMNode(
    instance,
  );

// 크기 상자를 만들지 않는 class. 'contents', 'md:contents', '!contents' 처럼 섞여 있어도 잡는다.
const isBoxless = (element: Element) =>
  [...element.classList].some((token) =>
    /(^|:)!?(contents|hidden)!?$/.test(token),
  ) || /display:\s*(contents|none)/.test(element.getAttribute('style') ?? '');

// 단위 setup 이 테스트마다 window·document 를 지우므로 먼저 붙잡아 둔다.
const testDocument = document;
const testWindow = window;

// 서버 렌더 문자열은 React 가 head 태그를 앞으로 모아, 소스에서 무엇이 먼저였는지 사라진다.
// 그래서 브라우저처럼 그린 뒤 Next 가 보는 첫 DOM 노드를 그대로 확인한다.
const renderFirstNode = async (children: ReactNode) => {
  let firstNode: Element | Text | null = null;
  let inScreen = false;
  const container = document.createElement('div');
  class ScrollProbe extends Component<{ children: ReactNode }> {
    componentDidMount() {
      // Next 처럼 처음 붙는 순간에 본다(그 뒤에는 화면 조각이 교체될 수 있다).
      firstNode = findDOMNode(this);
      inScreen = firstNode !== null && container.contains(firstNode);
    }
    render() {
      return this.props.children;
    }
  }
  document.body.appendChild(container);
  const root = createRoot(container);
  await act(async () => {
    root.render(createElement(ScrollProbe, null, children));
  });
  await act(async () => root.unmount());
  container.remove();
  return { node: firstNode as Element | Text | null, inScreen };
};

beforeEach(() => {
  vi.stubGlobal('document', testDocument);
  vi.stubGlobal('window', testWindow);
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
});

const expectSizedFirstNode = async (children: ReactNode) => {
  const { node, inScreen } = await renderFirstNode(children);
  // head 로 올라간 title·meta·link 가 첫 노드면 화면 밖이다.
  expect(inScreen).toBe(true);
  const element = node as Element;
  expect(['SCRIPT', 'STYLE', 'META', 'LINK', 'TITLE']).not.toContain(
    element.tagName,
  );
  expect(element.hasAttribute('hidden')).toBe(false);
  expect(isBoxless(element)).toBe(false);
};

describe('첫 요소 검사 자체', () => {
  const main = createElement('main', { key: 'main' });

  it.each([
    ['title 이 앞', [createElement('title', { key: 't' }, '글'), main]],
    [
      'meta 가 앞',
      [createElement('meta', { key: 'm', name: 'a', content: 'b' }), main],
    ],
    ['contents 가 다른 class 와 섞임', [
      createElement('div', { key: 'd', className: 'w-full contents' }),
    ]],
    ['변형 접두어 contents', [
      createElement('div', { key: 'd', className: 'md:contents' }),
    ]],
  ])('SCROLL-4 %s 이면 실패로 판정한다', async (_name, children) => {
    await expect(expectSizedFirstNode(children)).rejects.toThrow();
  });

  it('SCROLL-5 title 이 내용 뒤에 있으면 통과한다', async () => {
    await expectSizedFirstNode([
      main,
      createElement('title', { key: 't' }, '글'),
    ]);
  });
});

describe('상세 화면의 첫 요소', () => {
  it.each(
    pages,
  )('SCROLL-3 %s 의 렌더 첫 요소는 크기가 있다', async (_name, load, params) => {
    const Page = (await load()).default as (
      props: object,
    ) => Promise<ReactNode>;
    await expectSizedFirstNode(
      await Page({
        params: Promise.resolve(params),
        searchParams: Promise.resolve({}),
      }),
    );
  });
});
