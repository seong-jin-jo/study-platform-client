import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import {
  loadDismissed,
  removeLegacyDismissed,
  saveDismissed,
} from '../model/storage';

const subscribe = () => () => {};

/**
 * 서버 화면과 첫 그림에서는 닫힌 것으로 본다. 닫은 탭에서 캐릭터가 번쩍이지 않게.
 * 저장소가 막혀 있으면 closedHere 로 이번 화면에서만 닫는다.
 */
export const useDismissedMascot = () => {
  const stored = useSyncExternalStore(subscribe, loadDismissed, () => true);
  const [closedHere, setClosedHere] = useState(false);

  useEffect(removeLegacyDismissed, []);

  const dismiss = useCallback(() => {
    saveDismissed();
    setClosedHere(true);
  }, []);

  return { dismissed: stored || closedHere, dismiss };
};
