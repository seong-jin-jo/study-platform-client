import { useEffect, useSyncExternalStore } from 'react';

const HINT_KEY = 'zerowoni-chat:hint-seen:v1';
const HINT_MS = 6_000;
// 이만큼 지난 뒤에도 화면에 그려져 있어야 '봤음'으로 친다(다른 카드에 가려 숨을 수 있다).
const HINT_SEEN_MS = 1_000;
const HINT_SELECTOR = '[data-testid="zerowoni-hint"]';
const DESKTOP_QUERY = '(min-width: 768px)';

// 첫 방문 판정은 페이지를 연 뒤 한 번만 읽어 두고(저장소는 읽기만), 화면에 뜬 뒤에
// 본 표시를 남긴다. 외부 저장소 구독 규약(useSyncExternalStore)으로 상태를 켜고 끈다.
type HintState = 'unknown' | 'show' | 'done';
let hintState: HintState = 'unknown';
const listeners = new Set<() => void>();

const readEligible = (): boolean => {
  try {
    if (window.localStorage.getItem(HINT_KEY) !== null) return false;
  } catch {
    // 저장소를 못 읽는 환경에서는 띄우지 않는다(매번 뜨는 것을 막는다).
    return false;
  }
  return window.matchMedia?.(DESKTOP_QUERY)?.matches === true;
};

const subscribe = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const getSnapshot = (): boolean => {
  if (hintState === 'unknown') hintState = readEligible() ? 'show' : 'done';
  return hintState === 'show';
};

const finish = (): void => {
  if (hintState === 'done') return;
  hintState = 'done';
  for (const listener of listeners) listener();
};

const markSeen = (): void => {
  try {
    window.localStorage.setItem(HINT_KEY, '1');
  } catch {
    // 저장이 안 되면 다음 방문에도 뜰 수 있다. 화면 동작에는 영향이 없다.
  }
};

/** 데스크톱 첫 방문 때만 말풍선을 잠깐 보여 준다. 한 번 보이면 다시 뜨지 않는다. */
export function useFirstVisitHint(suppressed: boolean): boolean {
  const eligible = useSyncExternalStore(subscribe, getSnapshot, () => false);

  useEffect(() => {
    if (!eligible) return;
    const seenTimer = window.setTimeout(() => {
      const hint = document.querySelector(HINT_SELECTOR);
      if (hint && window.getComputedStyle(hint).display !== 'none') markSeen();
    }, HINT_SEEN_MS);
    const timer = window.setTimeout(finish, HINT_MS);
    return () => {
      window.clearTimeout(seenTimer);
      window.clearTimeout(timer);
    };
  }, [eligible]);

  useEffect(() => {
    // 패널을 열었으면 닫아도 다시 뜨지 않게 끝낸다.
    if (suppressed) finish();
  }, [suppressed]);

  return eligible && !suppressed;
}

export const resetFirstVisitHintForTest = (): void => {
  hintState = 'unknown';
  for (const listener of listeners) listener();
};
