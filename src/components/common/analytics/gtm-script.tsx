'use client';

import { GoogleTagManager } from '@next/third-parties/google';
import { useIsAnalyticsHost } from '@/components/common/analytics/analytics-host';

/** GTM 컨테이너 로더. 안에 든 태그까지 운영 주소에서만 돈다. */
export default function GtmScript({ gtmId }: { gtmId: string }) {
  const onProduction = useIsAnalyticsHost();
  if (!onProduction) return null;
  return <GoogleTagManager gtmId={gtmId} />;
}
