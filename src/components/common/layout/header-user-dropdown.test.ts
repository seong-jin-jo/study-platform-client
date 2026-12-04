import { createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
}));
vi.mock('@/components/common/modals/logout-confirm-modal', () => ({
  default: () => null,
}));
vi.mock('@/components/common/ui/(shadcn)/ui/dropdown-menu', () => ({
  DropdownMenu: ({ children }: { children: ReactNode }) =>
    createElement('div', null, children),
  DropdownMenuContent: ({
    children,
    className,
  }: {
    children: ReactNode;
    className?: string;
  }) => createElement('div', { className, role: 'menu' }, children),
  DropdownMenuItem: ({
    children,
    className,
  }: {
    children: ReactNode;
    className?: string;
  }) => createElement('button', { className, role: 'menuitem' }, children),
  DropdownMenuSeparator: ({ className }: { className?: string }) =>
    createElement('hr', { className }),
  DropdownMenuTrigger: ({
    children,
    className,
    ...props
  }: {
    children: ReactNode;
    className?: string;
    'aria-label'?: string;
  }) =>
    createElement('button', { className, type: 'button', ...props }, children),
}));
vi.mock('@/components/common/ui/avatar', () => ({
  default: () => createElement('span', null, 'avatar'),
}));
vi.mock('@/features/auth/model/use-auth', () => ({
  useAuthReady: () => ({
    data: { roleIds: ['ROLE_MEMBER'] },
    isAuthReady: true,
  }),
}));
vi.mock('@/hooks/queries/user/use-my-class-profile-query', () => ({
  useMyClassProfileQuery: () => ({ data: { email: 'member@example.com' } }),
}));
vi.mock('@/stores/use-user-store', () => ({
  useUserStore: (selector: (state: { memberId: number }) => unknown) =>
    selector({ memberId: 7 }),
}));
vi.mock('@/utils/avatar-utils', () => ({
  getDefaultAvatarSrc: () => '/avatar.svg',
}));

import HeaderUserDropdown from './header-user-dropdown';

function resolveResponsiveDisplay(className: string, width: number) {
  const displayClasses = className
    .split(' ')
    .filter((name) => name === 'hidden' || name.endsWith(':flex'));
  let resolved: string | undefined = displayClasses.find(
    (name) => name === 'hidden',
  );

  if (width >= 1024) {
    resolved =
      displayClasses.find((name) => name.startsWith('lg:')) ?? resolved;
  }

  return resolved?.split(':').at(-1);
}

describe('header user dropdown responsive contract', () => {
  it.each([
    768, 780, 820, 1023,
  ])('renders a 44px avatar-only trigger at %ipx without hiding the menu', (width) => {
    const markup = renderToStaticMarkup(
      createElement(HeaderUserDropdown, {
        nickname: '테스트 회원',
        levelName: '새싹',
      }),
    );
    const identityClass =
      markup.match(/data-testid="header-user-identity" class="([^"]+)"/)?.[1] ??
      '';

    expect(markup).toContain('min-h-550');
    expect(markup).toContain('min-w-550');
    expect(markup).toContain('aria-label="사용자 메뉴"');
    expect(resolveResponsiveDisplay(identityClass, width)).toBe('hidden');
    expect(markup).toContain('로그아웃');
  });

  it('restores the user identity from 1024px', () => {
    const markup = renderToStaticMarkup(
      createElement(HeaderUserDropdown, {
        nickname: '테스트 회원',
        levelName: '새싹',
      }),
    );
    const identityClass =
      markup.match(/data-testid="header-user-identity" class="([^"]+)"/)?.[1] ??
      '';

    expect(markup).toContain('min-h-550');
    expect(markup).toContain('lg:min-w-0');
    expect(markup).toContain('aria-label="사용자 메뉴"');
    expect(resolveResponsiveDisplay(identityClass, 1024)).toBe('flex');
    expect(markup).toContain('로그아웃');
  });
});
