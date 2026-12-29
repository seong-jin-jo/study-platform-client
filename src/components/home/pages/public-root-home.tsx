'use client';

import type { ReactNode } from 'react';
import PublicHomeFeed from '@/components/home/pages/public-home-feed';
import HomeFeed from '@/components/retention/home-feed';
import { isAuthenticatedMemberSessionState } from '@/features/auth/model/auth-session';
import { useAuthReady } from '@/features/auth/model/use-auth';

export default function PublicRootHome({
  guestIntro,
}: {
  /** 방문자와 검색 봇에게만 보이는 서버 렌더 소개. 회원 화면에는 나오지 않는다. */
  guestIntro?: ReactNode;
}) {
  const { isHydrated, sessionState } = useAuthReady();

  if (!isHydrated || !isAuthenticatedMemberSessionState(sessionState)) {
    return (
      <>
        {guestIntro}
        <PublicHomeFeed />
      </>
    );
  }

  return <HomeFeed />;
}
