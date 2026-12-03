import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next/link', () => ({
  default: ({ children, scroll: _scroll, ...props }: Record<string, unknown>) =>
    createElement('a', props, children as never),
}));
vi.mock('next/image', () => ({
  default: ({ unoptimized: _unoptimized, ...props }: Record<string, unknown>) =>
    createElement('img', props),
}));
vi.mock('@/components/saved-resource/save-resource-button', () => ({
  default: () => createElement('button', null, '저장'),
}));

import { HomeFeedCommunityPostCard } from './home-feed-card';

describe('HomeFeedCommunityPostCard', () => {
  it('F-9: 글쓴이 프로필 링크는 보이는 배치를 유지하며 44px 누름 높이를 확보한다', () => {
    const markup = renderToStaticMarkup(
      createElement(HomeFeedCommunityPostCard, {
        data: {
          resourceKey: 'post-1',
          href: '/community/1',
          authorName: '수연',
          authorPublicProfileUuid: '550e8400-e29b-41d4-a716-446655440042',
          title: '테스트 글',
        },
      }),
    );

    expect(markup).toMatch(
      /data-testid="home-feed-author-link"[^>]*class="[^"]*-my-150[^"]*min-h-550[^"]*"/,
    );
  });
});
