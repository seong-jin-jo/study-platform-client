import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const auth = vi.hoisted(() => ({ isMember: false, isHydrated: true }));
vi.mock('@/features/auth/model/use-auth', () => ({
  useAuthReady: () => ({ isHydrated: auth.isHydrated, sessionState: 'x' }),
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
  beforeEach(() => {
    auth.isMember = false;
    auth.isHydrated = true;
  });

  it('seo-0018 P2: 방문자에게는 소개를 피드 아래에 그린다', () => {
    expect(render()).toBe('<div>guest-feed</div><p>intro</p>');
  });

  it('seo-0018 P2: 세션 확인 전에는 소개가 로딩·피드 아래에만 있다', () => {
    auth.isHydrated = false;
    auth.isMember = true;
    expect(render()).toBe('<div>guest-feed</div><p>intro</p>');
  });

  it('seo-0018 P2: 회원 화면에는 소개를 넣지 않는다', () => {
    auth.isMember = true;
    expect(render()).toBe('<div>member-feed</div>');
  });
});
