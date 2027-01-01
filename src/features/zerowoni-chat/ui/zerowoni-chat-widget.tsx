'use client';

import { MessageCircle, X } from 'lucide-react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import Button from '@/components/common/ui/button';
import IconButton from '@/components/common/ui/icon-button';
import { useAuthReady } from '@/features/auth/model/use-auth';
import { isZerowoniHiddenPath } from '../model/hidden-paths';
import { trackZerowoni } from '../model/track';
import { useDismissedMascot } from './use-dismissed-mascot';
import { useFirstVisitHint } from './use-first-visit-hint';
import { useZerowoniChat } from './use-zerowoni-chat';
import ZerowoniChatPanel from './zerowoni-chat-panel';
import './zerowoni-chat.css';

export default function ZerowoniChatWidget() {
  const pathname = usePathname();
  const { isAuthenticated } = useAuthReady();
  const chat = useZerowoniChat({ isAuthenticated });
  const { dismissed, dismiss, restore } = useDismissedMascot();
  const showHint = useFirstVisitHint(chat.open || chat.disabled);

  if (chat.disabled || isZerowoniHiddenPath(pathname ?? undefined)) return null;
  if (dismissed === null) return null;

  if (dismissed) {
    return (
      <div data-testid="zerowoni-chat" data-zerowoni-open="false">
        <IconButton
          label="제로워니 다시 부르기"
          tone="ghost"
          size="md"
          data-testid="zerowoni-recall"
          onClick={() => {
            trackZerowoni('zerowoni_recall');
            restore();
            chat.openPanel();
          }}
          className="zerowoni-recall z-50 min-h-550 min-w-550 justify-start p-0 hover:bg-transparent"
        >
          <span className="flex h-450 w-300 items-center justify-center rounded-r-full border border-border-default border-l-0 bg-background-default text-text-subtle shadow-2">
            <MessageCircle aria-hidden="true" size={14} />
          </span>
        </IconButton>
      </div>
    );
  }

  const goLogin = () => {
    trackZerowoni('zerowoni_login_click');
    chat.persistBeforeLogin();
    const back = `${window.location.pathname}${window.location.search}`;
    window.location.assign(`/login?callbackUrl=${encodeURIComponent(back)}`);
  };

  return (
    <div data-testid="zerowoni-chat" data-zerowoni-open={chat.open}>
      {chat.open ? (
        <>
          <button
            type="button"
            aria-label="상담 닫기"
            tabIndex={-1}
            onClick={chat.closePanel}
            className="zerowoni-backdrop fixed inset-0 z-50 bg-background-dimmer md:hidden"
          />
          <div>
            <ZerowoniChatPanel
              messages={chat.messages}
              sending={chat.sending}
              usage={chat.usage}
              onSend={(text) => {
                chat.send(text).catch(() => undefined);
              }}
              onClose={chat.closePanel}
              onLogin={goLogin}
            />
          </div>
        </>
      ) : (
        <>
          {showHint && (
            <p
              aria-hidden="true"
              data-testid="zerowoni-hint"
              className="zerowoni-hint z-50 hidden rounded-150 border border-border-default bg-background-default px-150 py-100 font-designer-14m text-text-default shadow-2 md:block"
            >
              궁금한 거 물어봐요
            </p>
          )}
          <Button
            type="button"
            color="secondary"
            aria-label="제로워니와 상담하기"
            data-testid="zerowoni-widget"
            onClick={chat.openPanel}
            className="zerowoni-dock z-50 rounded-none bg-transparent p-0 hover:bg-transparent active:scale-95 active:bg-transparent"
          >
            <span className="zerowoni-bounce block h-full w-full">
              <Image
                src="/zerowoni-walk-crop.webp"
                alt=""
                width={56}
                height={44}
                unoptimized
                loading="lazy"
                className="size-full object-contain md:hidden motion-reduce:hidden"
              />
              <Image
                src="/zerowoni-walk-lg-crop.webp"
                alt=""
                width={150}
                height={118}
                unoptimized
                loading="lazy"
                className="hidden size-full object-contain md:block motion-reduce:md:hidden"
              />
              <Image
                src="/zerowoni-still-lg-crop.webp"
                alt=""
                width={150}
                height={118}
                unoptimized
                className="hidden size-full object-contain motion-reduce:block"
              />
            </span>
          </Button>
          <IconButton
            label="제로워니 닫기"
            tone="ghost"
            size="md"
            data-testid="zerowoni-dismiss"
            onClick={() => {
              trackZerowoni('zerowoni_dismiss');
              dismiss();
            }}
            className="zerowoni-dismiss z-50 min-h-550 min-w-550 items-start justify-start p-0 hover:bg-transparent"
          >
            <span className="flex size-300 items-center justify-center rounded-full border border-border-default bg-background-default text-text-subtle shadow-2">
              <X aria-hidden="true" size={14} />
            </span>
          </IconButton>
        </>
      )}
    </div>
  );
}
