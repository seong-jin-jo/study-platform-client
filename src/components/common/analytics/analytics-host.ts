import { useSyncExternalStore } from 'react';

// 광고 픽셀·Clarity·GA4 는 운영 주소에서만 띄운다. 로컬·검수·미리보기 방문이
// 실제 광고·통계에 섞이면 되돌릴 수 없다.
const PRODUCTION_HOSTS = new Set(['www.zeroone.it.kr', 'zeroone.it.kr']);

export const isAnalyticsHost = (hostname: string) =>
  PRODUCTION_HOSTS.has(hostname);

const subscribe = () => () => {};

/**
 * 서버 렌더와 첫 하이드레이션에서는 false 다. 브라우저 주소를 본 뒤에 켠다.
 * 그래서 로더는 화면의 첫 효과보다 늦게 붙는다. 마운트 직후 `window.gtag?.()` 를 부르면
 * 조용히 사라지므로, 첫 화면 이벤트는 dataLayer 대기열(ga4-events.ts)을 거쳐 보낸다.
 */
export const useIsAnalyticsHost = () =>
  useSyncExternalStore(
    subscribe,
    () => isAnalyticsHost(window.location.hostname),
    () => false,
  );
