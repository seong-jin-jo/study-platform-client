import { Users } from 'lucide-react';
import Image from 'next/image';
import type { ReactNode } from 'react';
import ShareButton from '@/components/common/share/share-button';
import { cn } from '@/components/common/ui/(shadcn)/lib/utils';
import type {
  CommunityRoomAxis,
  CommunityRoomSummary,
} from '@/types/community/room-hub';

const AXIS_CLASS: Record<CommunityRoomAxis, string> = {
  JOB: 'bg-background-accent-blue-subtle text-text-information',
  GOAL: 'bg-background-accent-rose-subtle text-text-brand',
  LEVEL: 'bg-background-accent-green-subtle text-text-success',
};

export default function RoomHero({
  room,
  action,
}: {
  room: CommunityRoomSummary;
  action?: ReactNode;
}) {
  const bannerUrl = room.bannerUrl?.trim();

  return (
    <header className="border-border-subtle bg-background-default rounded-250 overflow-hidden border">
      {bannerUrl && (
        <div
          className="bg-background-disabled relative h-1250 sm:h-1750"
          data-testid="community-room-detail-media"
        >
          <Image
            src={bannerUrl}
            alt={`${room.name} 배너`}
            fill
            sizes="100vw"
            unoptimized
            className="object-cover"
          />
          <div className="absolute inset-0 bg-linear-to-t from-black/70 via-black/20 to-transparent" />
          <p className="font-designer-12b text-text-inverse absolute right-175 bottom-125 left-175 line-clamp-1 rounded-full bg-black/45 px-125 py-50 backdrop-blur-sm sm:right-auto">
            {room.description}
          </p>
        </div>
      )}
      <div className="relative p-200 sm:p-250">
        <div className="flex flex-col gap-150 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <h1 className="font-designer-28b text-text-strong">{room.name}</h1>
            {!bannerUrl && (
              <p className="font-designer-13r text-text-subtle mt-75 max-w-2xl">
                {room.description}
              </p>
            )}
            <p className="font-designer-13m text-text-subtle mt-50 flex flex-wrap items-center gap-75">
              <span className="inline-flex items-center gap-50">
                <Users className="size-150" aria-hidden="true" />
                멤버 {room.memberCount.toLocaleString()}명
              </span>
              <span aria-hidden="true">·</span>
              <span>최근 7일 글 {room.stats.postCount7d}개</span>
              <span aria-hidden="true">·</span>
              <span>댓글 {room.stats.commentCount7d}개</span>
            </p>
            <div className="mt-100 flex flex-wrap gap-50">
              {room.axisTags.map((tag) => (
                <span
                  key={`${tag.axis}-${tag.code}`}
                  className={cn(
                    'font-designer-11b rounded-full px-100 py-50',
                    tag.axis
                      ? AXIS_CLASS[tag.axis]
                      : 'bg-background-accent-gray-subtle text-text-subtle',
                  )}
                >
                  {tag.label}
                </span>
              ))}
              {room.liveSignal && (
                <span className="font-designer-11b bg-fill-success-subtle-default text-text-success inline-flex items-center gap-50 rounded-full px-100 py-50">
                  <span className="bg-fill-success-default-default size-75 rounded-full" />
                  오늘 대화 중
                </span>
              )}
            </div>
          </div>
          <div className="flex shrink-0 items-center justify-end gap-150">
            <ShareButton
              surface="room_detail"
              path={`/community/rooms/${room.roomId}`}
              title={room.name}
            />
            {action}
          </div>
        </div>
      </div>
    </header>
  );
}
