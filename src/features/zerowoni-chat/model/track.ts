import { sendGTMEvent } from '@next/third-parties/google';

export type ZerowoniEventName =
  | 'zerowoni_open'
  | 'zerowoni_send'
  | 'zerowoni_login_prompt_shown'
  | 'zerowoni_login_click'
  | 'zerowoni_dismiss'
  | 'zerowoni_recall';

// 기존 PageViewTracker 와 같은 방식(GTM dataLayer)으로 보낸다.
export const trackZerowoni = (
  event: ZerowoniEventName,
  params: Record<string, string | number | boolean> = {},
): void => {
  if (typeof window === 'undefined') return;
  try {
    sendGTMEvent({ event, page_path: window.location.pathname, ...params });
  } catch {
    // 계측 실패가 상담을 막으면 안 된다.
  }
};
