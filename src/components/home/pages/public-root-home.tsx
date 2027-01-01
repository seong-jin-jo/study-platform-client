'use client';

import type { ReactNode } from 'react';
import PublicHomeFeed from '@/components/home/pages/public-home-feed';
import HomeFeed from '@/components/retention/home-feed';
import { isAuthenticatedMemberSessionState } from '@/features/auth/model/auth-session';
import { useAuthReady } from '@/features/auth/model/use-auth';

export default function PublicRootHome({
  guestIntro,
}: {
  /**
   * 방문자와 검색 봇이 읽는 서버 렌더 소개. 피드 아래에 둔다. 세션을 확인하기
   * 전에도 그려지므로, 위에 두면 회원 화면에 잠깐 보였다가 사라진다.
   */
  guestIntro?: ReactNode;
}) {
  const { isHydrated, sessionState } = useAuthReady();

  if (!isHydrated || !isAuthenticatedMemberSessionState(sessionState)) {
    return (
      <>
        <PublicHomeFeed />
        {guestIntro}
      </>
    );
  }

  return <HomeFeed />;
}
