'use client';

import type { ReactNode } from 'react';
import { useToastStore } from '@/stores/use-toast-store';

export const CLASS_COMING_SOON_MESSAGE =
  '클래스는 곧 열려요. 지금은 1:1 챌린지를 둘러보세요.';

/** 메뉴의 '곧 열림' 항목. 이동하지 않고 누르면 안내만 띄운다. */
export function ComingSoonButton({
  className,
  children,
  testId,
}: {
  className: string;
  children: ReactNode;
  testId?: string;
}) {
  const showToast = useToastStore((state) => state.showToast);

  return (
    <button
      type="button"
      className={className}
      data-testid={testId}
      onClick={() => showToast(CLASS_COMING_SOON_MESSAGE)}
    >
      {children}
    </button>
  );
}

export function SoonBadge() {
  return (
    <span className="font-designer-11b rounded-full bg-background-brand-default px-50 py-25 leading-none text-gray-0">
      Soon
    </span>
  );
}
