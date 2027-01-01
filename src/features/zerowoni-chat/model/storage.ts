// 로그인하러 나갔다 돌아와도 대화를 이어가기 위한 sessionStorage 보관.
import { MAX_HISTORY_MESSAGES } from './constants';

const STORAGE_KEY = 'zerowoni-chat:v1';

export interface StoredMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  /** login: 로그인 카드, limit: 상한 안내. 일반 답은 비어 있다. */
  kind?: 'login' | 'limit';
}

export interface StoredChat {
  messages: StoredMessage[];
  /** 로그인 카드를 만나 답을 못 받은 질문. 로그인 뒤 자동으로 다시 보낸다. */
  pendingQuestion?: string;
  open: boolean;
}

const isStoredMessage = (value: unknown): value is StoredMessage => {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === 'string' &&
    (v.role === 'user' || v.role === 'assistant') &&
    typeof v.text === 'string' &&
    (v.kind === undefined || v.kind === 'login' || v.kind === 'limit')
  );
};

export const loadChat = (): StoredChat | undefined => {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw) as Partial<StoredChat>;
    if (!Array.isArray(parsed.messages)) return undefined;
    return {
      messages: parsed.messages
        .filter(isStoredMessage)
        .slice(-MAX_HISTORY_MESSAGES * 2),
      pendingQuestion:
        typeof parsed.pendingQuestion === 'string'
          ? parsed.pendingQuestion
          : undefined,
      open: parsed.open === true,
    };
  } catch {
    return undefined;
  }
};

export const saveChat = (chat: StoredChat): void => {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(chat));
  } catch {
    // 저장소가 막힌 브라우저(사생활 보호 모드 등)에서는 복원만 포기한다.
  }
};

export const clearChat = (): void => {
  try {
    window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // 위와 같다.
  }
};

// 캐릭터를 닫은 상태는 그 탭 세션 동안만 기억한다(sessionStorage).
// 새로고침해도 닫혀 있고, 새 탭이나 다음 방문에는 다시 나온다.
// 예외: opener 가 있는 새 탭·탭 복제·탭 복원은 sessionStorage 가 이어져 닫힌 채로 열린다.
const DISMISSED_KEY = 'zerowoni-chat:dismissed:v1';

export const loadDismissed = (): boolean => {
  try {
    return window.sessionStorage.getItem(DISMISSED_KEY) === '1';
  } catch {
    return false;
  }
};

export const saveDismissed = (): void => {
  try {
    window.sessionStorage.setItem(DISMISSED_KEY, '1');
  } catch {
    // 저장소가 막혀 있으면 이번 화면에서만 닫는다.
  }
};

/** 예전에 localStorage 에 영구로 남긴 닫힘 값을 지운다. 읽지는 않는다. */
export const removeLegacyDismissed = (): void => {
  try {
    window.localStorage.removeItem(DISMISSED_KEY);
  } catch {
    // 저장소가 막혀 있으면 남아 있어도 읽지 않으니 그대로 둔다.
  }
};
