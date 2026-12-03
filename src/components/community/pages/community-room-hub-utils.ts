import type { CommunityRoomSummary } from '@/types/community/room-hub';

const ROOM_ICONS = {
  auto: '/community/rooms/icons/room-auto.jpg',
  deploy: '/community/rooms/icons/room-deploy.jpg',
  portfolio: '/community/rooms/icons/room-portfolio.jpg',
  web: '/community/rooms/icons/room-web.jpg',
} as const;

export const sortByActivity = (rooms: CommunityRoomSummary[]) =>
  rooms.slice().sort((left, right) => {
    if (right.newPostsToday !== left.newPostsToday) {
      return right.newPostsToday - left.newPostsToday;
    }

    return right.memberCount - left.memberCount;
  });

export const sortByPopularity = (rooms: CommunityRoomSummary[]) =>
  rooms
    .slice()
    .sort(
      (left, right) =>
        right.memberCount - left.memberCount ||
        right.newPostsToday - left.newPostsToday,
    );

export const getRoomIcon = (room: CommunityRoomSummary) => {
  const roomText =
    `${room.slug} ${room.code} ${room.name} ${room.description}`.toLowerCase();

  if (/자동|automation|office|excel/.test(roomText)) return ROOM_ICONS.auto;
  if (/배포|deploy|launch|server/.test(roomText)) return ROOM_ICONS.deploy;
  if (/취업|포트폴리오|portfolio|resume/.test(roomText)) {
    return ROOM_ICONS.portfolio;
  }

  return ROOM_ICONS.web;
};
