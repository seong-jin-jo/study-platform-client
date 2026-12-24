'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ComingSoonButton,
  SoonBadge,
} from '@/components/common/layout/class-coming-soon';
import { cn } from '@/components/common/ui/(shadcn)/lib/utils';

interface HeaderNavProps {
  isLoggedIn: boolean;
}

interface NavItem {
  href: string;
  label: string;
  comingSoon: boolean;
  badge?: string;
  external?: boolean;
  /** 이 접두어 아래 경로에서는 이 항목을 켜지 않는다(다른 항목이 맡는다). */
  excludePrefixes?: string[];
}

export const CHALLENGE_HREF = '/class/claude-code-challenge';

const NAV_ITEMS: NavItem[] = [
  { href: CHALLENGE_HREF, label: '1:1 챌린지', comingSoon: false },
  {
    href: '/class',
    label: '클래스',
    comingSoon: true,
    excludePrefixes: [CHALLENGE_HREF],
  },
  { href: '/community', label: '커뮤니티', comingSoon: false },
  { href: '/insights', label: '인사이트', comingSoon: false },
];

export function isNavItemActive(
  pathname: string,
  item: Pick<NavItem, 'href' | 'excludePrefixes'>,
) {
  if (item.excludePrefixes?.some((prefix) => pathname.startsWith(prefix))) {
    return false;
  }
  return pathname.startsWith(item.href);
}

export default function HeaderNav({ isLoggedIn: _isLoggedIn }: HeaderNavProps) {
  const pathname = usePathname();

  return (
    <nav className="font-designer-14m flex min-w-0 grow items-center gap-50 px-0 whitespace-nowrap lg:gap-75 lg:px-75 xl:shrink-0 xl:grow-0 xl:gap-100 xl:px-100">
      {NAV_ITEMS.map((item) => {
        const isActive = isNavItemActive(pathname, item);

        if (item.comingSoon) {
          return (
            <ComingSoonButton
              key={item.label}
              testId="nav-class-coming-soon"
              className={cn(
                'inline-flex min-h-550 shrink-0 cursor-pointer items-center gap-50 p-100 whitespace-nowrap',
                isActive ? 'text-text-brand' : 'text-text-subtle',
              )}
            >
              {item.label}
              <SoonBadge />
            </ComingSoonButton>
          );
        }

        return (
          <div key={item.label} className="relative shrink-0 whitespace-nowrap">
            {item.external ? (
              <a
                href={item.href}
                className={cn(
                  'p-100 max-lg:inline-flex max-lg:min-h-550 max-lg:items-center',
                  isActive ? 'text-text-brand' : 'text-text-subtle',
                )}
              >
                {item.label}
              </a>
            ) : (
              <Link
                href={item.href}
                className={cn(
                  'p-100 max-lg:inline-flex max-lg:min-h-550 max-lg:items-center',
                  isActive ? 'text-text-brand' : 'text-text-subtle',
                )}
              >
                {item.label}
              </Link>
            )}
            {item.badge && (
              <div className="absolute left-1/2 top-full z-50 -translate-x-1/2 animate-[pulse_1.6s_ease-in-out_infinite] pt-50">
                <div className="relative flex items-center justify-center rounded-100 bg-background-brand-default px-125 py-75">
                  <svg
                    viewBox="0 0 32.5848 28.75"
                    aria-hidden="true"
                    className="absolute bottom-full left-1/2 w-150 -translate-x-1/2 translate-y-px fill-background-brand-default"
                  >
                    <path d="M14.5604 0.999998C15.3302 -0.333336 17.2547 -0.333331 18.0245 1L32.3139 25.75C33.0837 27.0833 32.1214 28.75 30.5818 28.75H2.00298C0.463379 28.75 -0.498866 27.0833 0.270934 25.75L14.5604 0.999998Z" />
                  </svg>
                  <p className="font-designer-13m whitespace-nowrap text-gray-0">
                    {item.badge}
                  </p>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );
}
