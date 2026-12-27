'use client';

import { useRouter } from 'next/navigation';
import { startTransition } from 'react';
import Button from '@/components/common/ui/button';
import { InsightCategoryTabs } from '@/components/insights/insight-category-tabs';

/** 글 카드 자리 셋. */
export function InsightCardSkeletons() {
  return (
    <section
      aria-busy="true"
      aria-label="글 목록을 불러오는 중"
      className="flex max-w-9250 flex-col gap-200"
    >
      {[0, 1, 2].map((item) => (
        <div
          key={item}
          className="rounded-200 border border-border-subtle p-200"
        >
          <div className="h-150 w-2/5 animate-pulse rounded-full bg-fill-neutral-default-default motion-reduce:animate-none" />
          <div className="mt-125 h-250 w-11/12 animate-pulse rounded-full bg-fill-neutral-default-default motion-reduce:animate-none" />
          <div className="mt-125 h-150 w-3/4 animate-pulse rounded-full bg-fill-neutral-default-default motion-reduce:animate-none" />
        </div>
      ))}
    </section>
  );
}

export function InsightListSkeleton() {
  return (
    <main className="mx-auto flex w-full max-w-14100 flex-col gap-200 px-200 py-300 lg:py-600">
      <h1 className="font-designer-28b lg:font-designer-32b text-text-strong">
        인사이트
      </h1>
      <InsightCategoryTabs />
      <InsightCardSkeletons />
    </main>
  );
}

export function InsightListError({ reset }: { reset: () => void }) {
  const router = useRouter();
  return (
    <main className="mx-auto w-full max-w-9250 px-200 py-500">
      <div className="rounded-200 border border-border-subtle bg-background-alternative px-250 py-400 text-center">
        <h1 className="font-designer-18b text-text-strong">
          글 목록을 불러오지 못했어요
        </h1>
        <p className="font-designer-15r mt-50 text-text-subtle">
          잠시 뒤 다시 시도해 주세요.
        </p>
        <Button
          type="button"
          color="outlined"
          size="large"
          className="mt-200 min-h-600"
          onClick={() =>
            startTransition(() => {
              router.refresh();
              reset();
            })
          }
        >
          다시 불러오기
        </Button>
      </div>
    </main>
  );
}
