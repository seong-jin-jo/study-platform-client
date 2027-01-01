'use client';

import { Share } from 'lucide-react';
import { cn } from '@/components/common/ui/(shadcn)/lib/utils';
import TextActionButton from '@/components/common/ui/text-action-button';
import { shareLink } from '@/utils/share-link';
import type { ShareSurface } from '@/utils/share-tracking';

interface ShareButtonProps {
  surface: ShareSurface;
  path?: string;
  title?: string;
  className?: string;
}

export default function ShareButton({
  surface,
  path,
  title,
  className,
}: ShareButtonProps) {
  return (
    <TextActionButton
      data-testid={`share-${surface}`}
      onClick={() => {
        shareLink({ surface, path, title }).catch(() => {});
      }}
      icon={<Share className="h-200 w-200" aria-hidden="true" />}
      className={cn(
        'shrink-0 justify-center gap-75 border-0 p-0 font-designer-14m text-text-subtle transition-colors hover:text-text-default',
        className,
      )}
    >
      공유
    </TextActionButton>
  );
}
