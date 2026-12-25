import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { resolveRoomMemberRailState } from '@/components/community/pages/community-room-detail-page';

describe('방 상세의 옛 섬 진입점', () => {
  it('없어진 개척지 주소와 문구를 쓰지 않는다', () => {
    const source = readFileSync(
      'src/components/community/pages/community-room-detail-page.tsx',
      'utf8',
    );
    expect(source).not.toContain('/insights/land');
    expect(source).not.toMatch(/개척지|보물섬|개념글|화두/);
  });
});

describe('resolveRoomMemberRailState', () => {
  it('멤버 데이터가 둘 이상이면 populated 상태다', () => {
    expect(
      resolveRoomMemberRailState({
        membersProvided: true,
        postsPending: false,
        visibleMemberCount: 2,
      }),
    ).toBe('populated');
  });

  it('멤버가 한 명이면 alone 상태다', () => {
    expect(
      resolveRoomMemberRailState({
        membersProvided: true,
        postsPending: false,
        visibleMemberCount: 1,
      }),
    ).toBe('alone');
  });

  it('멤버 데이터와 피드를 함께 기다리면 loading 상태다', () => {
    expect(
      resolveRoomMemberRailState({
        membersProvided: false,
        postsPending: true,
        visibleMemberCount: 0,
      }),
    ).toBe('loading');
  });
});
