import { useCallback, useState, useSyncExternalStore } from 'react';
import { clearDismissed, loadDismissed, saveDismissed } from '../model/storage';

const subscribe = () => () => {};

/**
 * 서버 화면과 첫 그림에서는 아직 모른다(null). 캐릭터도 다시 부르기 손잡이도 번쩍이지 않게.
 * 저장소가 막혀 있으면 changedHere 로 이번 화면에서만 닫고 연다.
 */
export const useDismissedMascot = () => {
  const stored = useSyncExternalStore<boolean | null>(
    subscribe,
    loadDismissed,
    () => null,
  );
  const [changedHere, setChangedHere] = useState<boolean | null>(null);

  const dismiss = useCallback(() => {
    saveDismissed();
    setChangedHere(true);
  }, []);

  const restore = useCallback(() => {
    clearDismissed();
    setChangedHere(false);
  }, []);

  return { dismissed: changedHere ?? stored, dismiss, restore };
};
