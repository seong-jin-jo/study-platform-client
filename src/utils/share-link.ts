import { useToastStore } from '@/stores/use-toast-store';
import { type ShareSurface, trackShare } from '@/utils/share-tracking';

const SHARE_ORIGIN = 'https://www.zeroone.it.kr';
const CLIPBOARD_TIMEOUT_MS = 3000;

/** 권한 질문에 막힌 writeText 는 끝나지 않는다. 그때도 실패를 알려야 한다. */
const copyText = async (text: string) => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(
      () => reject(new Error('clipboard timeout')),
      CLIPBOARD_TIMEOUT_MS,
    );
  });

  try {
    await Promise.race([navigator.clipboard.writeText(text), timeout]);
  } finally {
    clearTimeout(timer);
  }
};

/** 공유하는 주소는 늘 정규 주소다. 접속 주소에 붙은 추적 쿼리·목록 위치는 버린다. */
export const toCanonicalShareUrl = (path: string) =>
  new URL(path.split(/[?#]/)[0] || '/', SHARE_ORIGIN).toString();

interface ShareLinkParams {
  surface: ShareSurface;
  /** 생략하면 지금 보고 있는 경로 */
  path?: string;
  /** 생략하면 문서 제목 */
  title?: string;
}

/** 시스템 공유창을 먼저 띄우고, 없거나 실패하면 링크를 복사한다. */
export const shareLink = async ({ surface, path, title }: ShareLinkParams) => {
  const url = toCanonicalShareUrl(path ?? window.location.pathname);

  if (navigator.share) {
    try {
      await navigator.share({ title: title || document.title, url });
      trackShare(surface, 'system_share');
      return;
    } catch (error) {
      // 사용자가 공유창을 닫은 것은 실패가 아니다. 복사로 넘어가지 않는다.
      if (error instanceof DOMException && error.name === 'AbortError') {
        trackShare(surface, 'canceled');
        return;
      }
    }
  }

  const { showToast } = useToastStore.getState();

  try {
    await copyText(url);
    showToast('링크를 복사했어요', 'success');
    trackShare(surface, 'clipboard');
  } catch {
    showToast('링크를 복사하지 못했어요', 'error');
    trackShare(surface, 'failed');
  }
};
