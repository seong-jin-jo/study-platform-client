'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import {
  CHAT_ENDPOINT,
  ERROR_MESSAGE,
  KIND_HEADER,
  LIMIT_HEADER,
  MAX_HISTORY_MESSAGES,
  MAX_INPUT_CHARS,
  REMAINING_HEADER,
} from '../model/constants';
import {
  clearChat,
  loadChat,
  type StoredMessage,
  saveChat,
} from '../model/storage';
import { trackZerowoni } from '../model/track';

export interface ChatUsage {
  limit: number;
  /** 서버 공유 카운터가 있을 때만 온다. 없으면 한정 문구만 보여 준다. */
  remaining?: number;
}

const readUsageHeaders = (headers: Headers): ChatUsage | undefined => {
  const limit = Number.parseInt(headers.get(LIMIT_HEADER) ?? '', 10);
  if (!Number.isFinite(limit)) return undefined;
  const remaining = Number.parseInt(headers.get(REMAINING_HEADER) ?? '', 10);
  return Number.isFinite(remaining) ? { limit, remaining } : { limit };
};

export type ChatMessage = StoredMessage & { streaming?: boolean };

const subscribeNever = (): (() => void) => () => undefined;

const newId = (): string =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

const toHistory = (messages: ChatMessage[]) =>
  messages
    .filter((m) => !m.kind && !m.streaming && m.text.trim())
    .slice(-MAX_HISTORY_MESSAGES)
    .map((m) => ({ role: m.role, content: m.text }));

export function useZerowoniChat({
  isAuthenticated,
  dismissed,
}: {
  isAuthenticated: boolean;
  /** 캐릭터를 닫은 탭. 답을 볼 수 없으므로 자동 재전송을 하지 않는다. */
  dismissed: boolean;
}) {
  // 로그인하러 나갔다 돌아온 대화를 되살린다. 서버 렌더에는 sessionStorage 가 없으므로
  // 처음 값은 브라우저에서만 읽고, 화면에는 하이드레이션이 끝난 뒤(hydrated)에 드러낸다.
  const [stored] = useState(() =>
    typeof window === 'undefined' ? undefined : loadChat(),
  );
  const [messages, setMessages] = useState<ChatMessage[]>(
    () => stored?.messages ?? [],
  );
  const [wantsOpen, setOpen] = useState(() => stored?.open ?? false);
  const [sending, setSending] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [pendingQuestion, setPendingQuestion] = useState<string | undefined>(
    () => stored?.pendingQuestion,
  );
  const [usage, setUsage] = useState<ChatUsage>();
  const hydrated = useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );
  const open = wantsOpen && hydrated;
  const messagesRef = useRef<ChatMessage[]>([]);
  const abortRef = useRef<AbortController | null>(null);
  messagesRef.current = messages;

  useEffect(() => {
    if (!hydrated) return;
    const settled = messages.filter((m) => !m.streaming);
    if (settled.length === 0 && !pendingQuestion) {
      clearChat();
      return;
    }
    saveChat({
      messages: settled.map(({ id, role, text, kind }) => ({
        id,
        role,
        text,
        kind,
      })),
      pendingQuestion,
      open,
    });
  }, [hydrated, messages, pendingQuestion, open]);

  // 패널을 열 때마다 서버 공유 카운터의 오늘 남은 답변 수를 읽어 온다.
  useEffect(() => {
    if (!hydrated || !open) return;
    const controller = new AbortController();
    fetch(CHAT_ENDPOINT, { cache: 'no-store', signal: controller.signal })
      .then(async (response) => {
        const next = readUsageHeaders(response.headers);
        if (response.ok && next) setUsage(next);
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, [hydrated, open]);

  const patchMessage = useCallback(
    (id: string, patch: Partial<ChatMessage>) =>
      setMessages((prev) =>
        prev.map((m) => (m.id === id ? { ...m, ...patch } : m)),
      ),
    [],
  );

  const request = useCallback(
    // resumed: 로그인 복귀 뒤 자동으로 다시 보낸 요청
    async (history: ChatMessage[], resumed = false) => {
      const placeholder: ChatMessage = {
        id: newId(),
        role: 'assistant',
        text: '',
        streaming: true,
      };
      setMessages((prev) => [...prev, placeholder]);
      setSending(true);
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const response = await fetch(CHAT_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages: toHistory(history) }),
          signal: controller.signal,
        });
        const kind = response.headers.get(KIND_HEADER);
        const nextUsage = readUsageHeaders(response.headers);
        if (nextUsage) setUsage(nextUsage);

        if (kind === 'disabled') {
          setDisabled(true);
          setMessages((prev) => prev.filter((m) => m.id !== placeholder.id));
          return;
        }
        if (kind === 'login_required') {
          // 자동으로 다시 보낸 질문이 또 거절되면 예약하지 않는다(무한 반복 방지).
          // 사용자가 로그인 버튼을 누르면 persistBeforeLogin 이 다시 예약한다.
          if (!resumed) setPendingQuestion(history.at(-1)?.text ?? '');
          patchMessage(placeholder.id, {
            text: '로그인하면 이어서 상담할 수 있어요',
            kind: 'login',
            streaming: false,
          });
          trackZerowoni('zerowoni_login_prompt_shown');
          return;
        }
        if (!response.ok) throw new Error(`status ${response.status}`);
        if (kind === 'limit') {
          const body = (await response.json()) as { text?: string };
          patchMessage(placeholder.id, {
            text: body.text ?? ERROR_MESSAGE,
            kind: 'limit',
            streaming: false,
          });
          return;
        }
        if (
          response.headers.get('content-type')?.includes('application/json')
        ) {
          const body = (await response.json()) as { text?: string };
          patchMessage(placeholder.id, {
            text: body.text ?? ERROR_MESSAGE,
            streaming: false,
          });
          return;
        }

        const reader = response.body?.getReader();
        if (!reader) throw new Error('no body');
        const decoder = new TextDecoder();
        let text = '';
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          text += decoder.decode(value, { stream: true });
          patchMessage(placeholder.id, { text });
        }
        text += decoder.decode();
        patchMessage(placeholder.id, {
          text: text.trim() ? text : ERROR_MESSAGE,
          streaming: false,
        });
      } catch (error) {
        if ((error as Error).name === 'AbortError') {
          setMessages((prev) => prev.filter((m) => m.id !== placeholder.id));
          return;
        }
        patchMessage(placeholder.id, {
          text: ERROR_MESSAGE,
          streaming: false,
        });
      } finally {
        setSending(false);
        abortRef.current = null;
      }
    },
    [patchMessage],
  );

  const send = useCallback(
    async (raw: string) => {
      const text = raw.trim().slice(0, MAX_INPUT_CHARS);
      if (!text || sending) return;
      const userMessage: ChatMessage = { id: newId(), role: 'user', text };
      // 이전 로그인 카드는 새 질문과 함께 정리한다.
      const base = messagesRef.current.filter((m) => m.kind !== 'login');
      const history = [...base, userMessage];
      setPendingQuestion(undefined);
      setMessages(history);
      trackZerowoni('zerowoni_send', {
        turn: history.filter((m) => m.role === 'user').length,
      });
      await request(history);
    },
    [request, sending],
  );

  // 로그인을 마치고 돌아오면 못 받은 질문을 이어서 보낸다. 질문당 한 번만 보낸다.
  useEffect(() => {
    if (!hydrated || !isAuthenticated || !pendingQuestion || sending) return;
    if (dismissed) return;
    const last = messagesRef.current.at(-1);
    if (last?.kind !== 'login') return;
    const history = messagesRef.current.filter((m) => m.kind !== 'login');
    setPendingQuestion(undefined);
    setMessages(history);
    setOpen(true);
    request(history, true).catch(() => undefined);
  }, [hydrated, isAuthenticated, dismissed, pendingQuestion, sending, request]);

  const openPanel = useCallback(() => {
    setOpen(true);
    trackZerowoni('zerowoni_open');
  }, []);

  const closePanel = useCallback(() => {
    abortRef.current?.abort();
    setOpen(false);
  }, []);

  const persistBeforeLogin = useCallback(() => {
    const current = messagesRef.current;
    const unanswered =
      current.at(-1)?.kind === 'login'
        ? current.findLast((m) => m.role === 'user')?.text
        : undefined;
    saveChat({
      messages: current
        .filter((m) => !m.streaming)
        .map(({ id, role, text, kind }) => ({ id, role, text, kind })),
      pendingQuestion: pendingQuestion ?? unanswered,
      open: true,
    });
  }, [pendingQuestion]);

  return {
    messages,
    open,
    sending,
    disabled,
    usage,
    send,
    openPanel,
    closePanel,
    persistBeforeLogin,
  };
}
