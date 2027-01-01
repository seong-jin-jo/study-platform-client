import type { ComponentProps } from 'react';
import { RoleBadge } from '@/components/class/builder-feed-utils';
import ShareButton from '@/components/common/share/share-button';

interface ClassQnaMetaRowProps {
  author: {
    nickname: string;
    role: ComponentProps<typeof RoleBadge>['variant'];
  };
  createdLabel: string;
  viewCount: number | undefined;
}

export default function ClassQnaMetaRow({
  author,
  createdLabel,
  viewCount,
}: ClassQnaMetaRowProps) {
  return (
    <div className="mb-300 flex items-center gap-150">
      <div className="flex items-center gap-100">
        <div className="flex size-350 shrink-0 items-center justify-center rounded-full bg-gray-200">
          <p className="font-designer-12r text-gray-600">
            {author.nickname.charAt(0)}
          </p>
        </div>
        <p className="font-designer-14b text-gray-800">{author.nickname}</p>
        <RoleBadge variant={author.role} />
      </div>
      <p className="font-designer-14r text-gray-400">{createdLabel} 작성</p>
      <p className="font-designer-14r text-gray-400">조회 {viewCount}</p>
      <ShareButton surface="class_qna" className="ml-auto" />
    </div>
  );
}
