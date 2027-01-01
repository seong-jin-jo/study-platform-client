import { Quote, Sparkles } from 'lucide-react';
import type { ReactNode } from 'react';

/** quote: 연한 바탕 + 생각을 먼저. ribbon: 색 머리띠 + 생각을 아래에. */
export type NewsPickVariant = 'quote' | 'ribbon';

export const DEFAULT_PICK_VARIANT: NewsPickVariant = 'quote';

/** 강조 틀 안의 영상·SNS 카드는 자기 테두리를 지운다(테두리 두 겹 방지). */
export const PICK_INNER_CARD_CLASS =
  'rounded-none border-y-0 px-0 py-0 sm:rounded-none sm:border-0 lg:px-0 lg:py-0';

const LABEL = '제로원 픽';

function PickQuote({
  comment,
  className,
}: {
  comment: string;
  className: string;
}) {
  return (
    <blockquote className={className} data-testid="news-pick-comment">
      <p className="font-designer-16b line-clamp-6 break-words whitespace-pre-line text-text-strong">
        {comment}
      </p>
    </blockquote>
  );
}

/**
 * 운영자가 직접 고른 소식의 강조 틀. 영상·글·SNS 카드를 그대로 감싸고
 * 고른 이의 생각(comment)을 인용처럼 카드에서 바로 보여 준다.
 */
export function NewsPickFrame({
  comment,
  variant = DEFAULT_PICK_VARIANT,
  children,
}: {
  comment?: string | null;
  variant?: NewsPickVariant;
  children: ReactNode;
}) {
  const one = comment?.trim();

  if (variant === 'ribbon') {
    return (
      <div
        className="overflow-hidden border-y border-border-brand bg-background-default sm:rounded-200 sm:border"
        data-testid="news-pick"
        data-pick-variant={variant}
      >
        <p className="font-designer-14b flex items-center gap-75 bg-fill-brand-default-default px-175 py-100 text-text-inverse">
          <Sparkles className="size-175" aria-hidden />
          {LABEL}
        </p>
        <div className="p-150">{children}</div>
        {one && (
          <div className="flex gap-125 bg-background-accent-rose-subtle px-175 py-150">
            <Quote
              className="size-250 flex-none text-text-brand"
              aria-hidden
              fill="currentColor"
            />
            <PickQuote comment={one} className="min-w-0 flex-1" />
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className="border-y-2 border-border-brand bg-background-accent-rose-subtle p-150 sm:rounded-200 sm:border-2"
      data-testid="news-pick"
      data-pick-variant={variant}
    >
      <p className="font-designer-13b inline-flex items-center gap-50 rounded-full bg-fill-brand-default-default px-125 py-50 text-text-inverse">
        <Sparkles className="size-150" aria-hidden />
        {LABEL}
      </p>
      {one && (
        <PickQuote
          comment={one}
          className="mt-125 border-l-4 border-l-border-brand pl-150"
        />
      )}
      <div className="mt-150 rounded-150 bg-background-default p-150">
        {children}
      </div>
    </div>
  );
}
