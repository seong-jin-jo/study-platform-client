import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

const auth = vi.hoisted(() => ({ isMember: false }));
vi.mock('@/features/auth/model/use-auth', () => ({
  useAuthReady: () => ({ isHydrated: true, sessionState: 'x' }),
}));
vi.mock('@/features/auth/model/auth-session', () => ({
  isAuthenticatedMemberSessionState: () => auth.isMember,
}));
vi.mock('@/components/home/pages/public-home-feed', () => ({
  default: () => createElement('div', null, 'guest-feed'),
}));
vi.mock('@/components/retention/home-feed', () => ({
  default: () => createElement('div', null, 'member-feed'),
}));

import PublicRootHome from './public-root-home';

const render = () =>
  renderToStaticMarkup(
    createElement(PublicRootHome, {
      guestIntro: createElement('p', null, 'intro'),
    }),
  );

describe('PublicRootHome', () => {
  it('seo-0018 P2: 방문자에게는 소개를 피드 위에 그린다', () => {
    auth.isMember = false;
    expect(render()).toBe('<p>intro</p><div>guest-feed</div>');
  });

  it('seo-0018 P2: 회원 화면에는 소개를 넣지 않는다', () => {
    auth.isMember = true;
    expect(render()).toBe('<div>member-feed</div>');
  });
});
