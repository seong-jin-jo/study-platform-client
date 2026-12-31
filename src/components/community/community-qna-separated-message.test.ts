import { createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next/link', () => ({
  default: ({ children, ...props }: { children: ReactNode }) =>
    createElement('a', props, children),
}));

import CommunityQnaSeparatedMessage from './community-qna-separated-message';

describe('질문 자리로 분리된 글 안내', () => {
  it('BUG1-3 막다른 화면이 아니라 커뮤니티 링크를 주고 개발자 문구를 쓰지 않는다', () => {
    const html = renderToStaticMarkup(
      createElement(CommunityQnaSeparatedMessage),
    );

    expect(html).toContain('href="/community"');
    expect(html).not.toContain('API');
  });
});
