import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import CommunityReadOnly from './community-read-only';

const post = vi.hoisted(() => ({ board: 'qna' }));

vi.mock('@/features/community/model/use-community-query', () => ({
  useCommunityPostDetailQuery: () => ({
    isError: false,
    data: {
      id: 1,
      title: '글',
      board: post.board,
      authorName: '글쓴이',
      createdAt: '1일 전',
      content: '본문',
    },
  }),
}));
vi.mock('@/features/community/ui/community-detail-body-section', () => ({
  default: () => null,
}));

const render = (board: string) => {
  post.board = board;
  return renderToStaticMarkup(createElement(CommunityReadOnly, { postId: 1 }));
};

describe('앱인토스 읽기 화면의 게시판 이름', () => {
  it.each([
    ['qna', '질문답변'],
    ['free', '자유'],
    ['achievement', '자랑거리'],
    ['knowledge', 'IT 지식'],
    ['new-code', '알 수 없는 게시판'],
  ])('BOARD-1 %s 코드값은 %s 로 보인다', (board, label) => {
    const html = render(board);
    expect(html).toContain(`>${label}</p>`);
    expect(html).not.toContain(`>${board}</p>`);
  });
});
