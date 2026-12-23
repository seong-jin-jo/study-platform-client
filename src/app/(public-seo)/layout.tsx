import { GoogleTagManager } from '@next/third-parties/google';
import type { Metadata } from 'next';
import AdPixelsScript from '@/components/common/analytics/ad-pixels-script';
import ClarityScript from '@/components/common/analytics/clarity-script';
import { GoogleAnalyticsCookieSafe } from '@/components/common/analytics/google-analytics-cookie-safe';
import PageViewTracker from '@/components/common/analytics/page-view-tracker';
import GlobalToast from '@/components/common/ui/global-toast';
import { PublicAuthBootstrap } from '@/features/auth/client/public-auth-bootstrap';
import { AUTH_COOKIE_NAMES } from '@/features/auth/model/auth-cookie';
import ZerowoniChat from '@/features/zerowoni-chat/ui/zerowoni-chat';
import MainProvider from '@/providers';
import { getServerCookie } from '@/utils/server-cookie';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
export const metadata: Metadata = {
  title: null,
  description: null,
};

const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID;
const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

export default async function PublicSeoLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // REG-05 (2차): refresh_token 쿠키는 httpOnly라 브라우저 스크립트에서 읽을
  // 수 없어, 클라이언트만으로는 "이 방문자가 갱신 가능한 세션인지"를 첫
  // 렌더 시점에 알 방법이 없었다. 그래서 PublicAuthBootstrap이 진짜 첫
  // 방문(쿠키 0개)에도 매번 refresh를 1회 쳐보고 400을 받았다. 서버는 이
  // 요청의 쿠키를 이미 알고 있으므로(미들웨어의 hasRefreshToken 가드와
  // 동일한 사실을 여기서도 그대로 읽는다) 그 사실을 첫 렌더에 실어 보낸다.
  const hasRefreshTokenHint = Boolean(
    await getServerCookie(AUTH_COOKIE_NAMES.REFRESH_TOKEN),
  );

  return (
    <>
      {GTM_ID && <GoogleTagManager gtmId={GTM_ID} />}
      <ClarityScript />
      <AdPixelsScript />
      {GA_MEASUREMENT_ID && (
        <GoogleAnalyticsCookieSafe gaId={GA_MEASUREMENT_ID} />
      )}
      <MainProvider>
        <PublicAuthBootstrap hasRefreshTokenHint={hasRefreshTokenHint}>
          <GlobalToast />
          <PageViewTracker />
          {children}
          <ZerowoniChat />
        </PublicAuthBootstrap>
      </MainProvider>
    </>
  );
}
