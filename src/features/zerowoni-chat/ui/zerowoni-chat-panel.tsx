'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/components/common/ui/(shadcn)/lib/utils';
import Button from '@/components/common/ui/button';
import { linkifyReply } from './linkify';
import type { ChatMessage, ChatUsage } from './use-zerowoni-chat';
import { LIMIT_MESSAGE, MAX_INPUT_CHARS } from '../model/constants';

const GREETING =
  '안녕하세요, 제로워니예요! 코딩을 몰라도 AI 로 만들기 시작할 수 있게 도와드려요. 궁금한 걸 편하게 물어봐 주세요.';
const QUICK_QUESTIONS = [
  '어떤 클래스부터 들을까요?',
  '바이브코딩 처음인데요',
  '이번 주 IT 소식 알려주세요',
];

const bubbleBase = 'max-w-5/6 rounded-150 px-150 py-100 font-designer-14r';

function Bubble({
  message,
  onLogin,
}: {
  message: ChatMessage;
  onLogin: () => void;
}) {
  if (message.role === 'user') {
    return (
      <div className="flex justify-end">
        <p
          data-role="user"
          className={cn(
            bubbleBase,
            'bg-fill-brand-default-default whitespace-pre-wrap text-text-inverse',
          )}
        >
          {message.text}
        </p>
      </div>
    );
  }

  return (
    <div className="flex justify-start">
      <div
        data-role="assistant"
        className={cn(
          bubbleBase,
          'bg-fill-neutral-default-default whitespace-pre-wrap text-text-default',
        )}
      >
        {message.streaming && !message.text ? (
          <span
            role="status"
            aria-label="제로워니가 답을 쓰는 중"
            className="flex items-center gap-50 py-50"
          >
            <span className="zerowoni-dot size-100 rounded-full bg-fill-neutral-strong-default" />
            <span className="zerowoni-dot size-100 rounded-full bg-fill-neutral-strong-default [animation-delay:150ms]" />
            <span className="zerowoni-dot size-100 rounded-full bg-fill-neutral-strong-default [animation-delay:300ms]" />
          </span>
        ) : (
          linkifyReply(message.text)
        )}
        {message.kind === 'login' && (
          <Button
            type="button"
            size="large"
            className="mt-150 w-full"
            data-testid="zerowoni-login"
            onClick={onLogin}
          >
            로그인
          </Button>
        )}
      </div>
    </div>
  );
}

export default function ZerowoniChatPanel({
  messages,
  sending,
  usage,
  onSend,
  onClose,
  onLogin,
}: {
  messages: ChatMessage[];
  sending: boolean;
  usage: ChatUsage | undefined;
  onSend: (text: string) => void;
  onClose: () => void;
  onLogin: () => void;
}) {
  const [draft, setDraft] = useState('');
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const composing = useRef(false);
  const hasUserMessage = messages.some((m) => m.role === 'user');
  const lastKind = messages.at(-1)?.kind;
  const soldOut = usage?.remaining === 0;
  const inputLocked =
    sending || lastKind === 'login' || lastKind === 'limit' || soldOut;

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages]);

  useEffect(() => {
    inputRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const submit = () => {
    if (!draft.trim() || inputLocked) return;
    onSend(draft);
    setDraft('');
  };

  return (
    <section
      role="dialog"
      aria-label="제로워니 상담"
      data-testid="zerowoni-panel"
      className="zerowoni-panel z-50 flex flex-col overflow-hidden border border-border-default bg-background-default shadow-2"
    >
      <header className="flex shrink-0 items-center gap-100 border-b border-border-subtle px-200 py-100">
        <Image
          src="/zerowoni-still-lg-crop.webp"
          alt=""
          width={51}
          height={40}
          unoptimized
          className="h-500 w-auto"
        />
        <h2 className="font-designer-16b text-text-strong">제로워니</h2>
        <span className="rounded-50 bg-fill-neutral-default-default px-75 py-25 font-designer-13m text-text-subtle">
          AI
        </span>
        <Button
          type="button"
          color="secondary"
          aria-label="상담 닫기"
          onClick={onClose}
          className="ml-auto size-550 rounded-full bg-transparent p-0 text-text-subtle"
        >
          <svg viewBox="0 0 24 24" className="size-300" aria-hidden="true">
            <path
              d="M6 6l12 12M18 6L6 18"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
            />
          </svg>
        </Button>
      </header>
      {usage && (
        <p
          data-testid="zerowoni-usage"
          className="shrink-0 border-b border-border-subtle bg-fill-neutral-default-default px-200 py-75 font-designer-13m text-text-subtle"
        >
          {/* 공유 카운터가 없으면 인스턴스마다 따로 세므로 숫자를 약속하지 않는다. */}
          {usage.remaining === undefined
            ? '운영자가 가난해서 답할 수 있는 횟수가 하루에 정해져 있어요'
            : `운영자가 가난해서 하루 ${usage.limit}번만 답해요 · 오늘 남은 답변 ${usage.remaining}`}
        </p>
      )}

      <div
        ref={logRef}
        role="log"
        aria-live="polite"
        aria-busy={sending}
        data-testid="zerowoni-log"
        className="flex min-h-0 flex-1 flex-col gap-100 overflow-y-auto px-200 py-200"
      >
        <div className="flex justify-start">
          <p
            className={cn(
              bubbleBase,
              'bg-fill-neutral-default-default text-text-default',
            )}
          >
            {GREETING}
          </p>
        </div>
        {!hasUserMessage && (
          <div className="flex flex-wrap gap-100" data-testid="zerowoni-chips">
            {QUICK_QUESTIONS.map((question) => (
              <Button
                key={question}
                type="button"
                color="outlined"
                onClick={() => onSend(question)}
                disabled={inputLocked}
                className="min-h-550 rounded-full px-200 font-designer-14m"
              >
                {question}
              </Button>
            ))}
          </div>
        )}
        {messages.map((message) => (
          <Bubble key={message.id} message={message} onLogin={onLogin} />
        ))}
        {soldOut && lastKind !== 'limit' && (
          <Bubble
            message={{
              id: 'sold-out',
              role: 'assistant',
              text: LIMIT_MESSAGE,
              kind: 'limit',
            }}
            onLogin={onLogin}
          />
        )}
      </div>

      <form
        className="flex shrink-0 items-end gap-100 border-t border-border-subtle zerowoni-composer px-200 py-150"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <textarea
          ref={inputRef}
          value={draft}
          rows={1}
          maxLength={MAX_INPUT_CHARS}
          disabled={lastKind === 'login' || lastKind === 'limit' || soldOut}
          placeholder={
            lastKind === 'login'
              ? '로그인하고 이어서 물어봐요'
              : lastKind === 'limit' || soldOut
                ? '오늘 몫은 끝났어요, 내일 다시 와요'
                : '궁금한 걸 물어보세요'
          }
          aria-label="제로워니에게 질문하기"
          onChange={(event) => setDraft(event.target.value)}
          onCompositionStart={() => {
            composing.current = true;
          }}
          onCompositionEnd={() => {
            composing.current = false;
          }}
          onKeyDown={(event) => {
            if (
              event.key === 'Enter' &&
              !event.shiftKey &&
              !composing.current &&
              !event.nativeEvent.isComposing
            ) {
              event.preventDefault();
              submit();
            }
          }}
          className="max-h-1000 min-h-550 flex-1 resize-none rounded-100 border border-border-default bg-background-default px-150 py-100 font-designer-16r text-text-default placeholder:text-text-subtlest disabled:bg-background-disabled"
        />
        <Button
          type="submit"
          size="large"
          aria-label="보내기"
          disabled={!draft.trim() || inputLocked}
          className="min-w-550 shrink-0"
        >
          보내기
        </Button>
      </form>
    </section>
  );
}
