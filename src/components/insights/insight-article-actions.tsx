'use client';

import { sendGTMEvent } from '@next/third-parties/google';
import { ThumbsUp, Users } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useMemo, useRef } from 'react';
import { recordInsightView } from '@/api/endpoints/insights/insight-worldmap-api';
import { cn } from '@/components/common/ui/(shadcn)/lib/utils';
import Button from '@/components/common/ui/button';
import ToggleButton from '@/components/common/ui/toggle/button';
import { triggerReadCelebration } from '@/components/insights/article-celebration';
import type { InsightArticleContext } from '@/components/insights/insight-categories';
import { InsightContinuation } from '@/components/insights/insight-continuation';
import SaveResourceButton from '@/components/saved-resource/save-resource-button';
import {
  useInsightHelpfulMutation,
  useInsightMapQuery,
  useInsightProgressMutation,
} from '@/hooks/queries/insights/use-insight-worldmap-query';
import { useToastStore } from '@/stores/use-toast-store';
import type { InsightMapArticle } from '@/types/insight-worldmap';
import { SAVED_RESOURCE_TYPE } from '@/types/saved-resource';

interface PublicSocialProofSnapshot {
  documentId: string;
  explorerCount: number;
  helpfulCount: number;
  viewCount: number;
}

export const resolvePublicSocialProofSnapshot = ({
  article,
  documentId,
  previous,
}: {
  article?: InsightMapArticle;
  documentId: string;
  previous?: PublicSocialProofSnapshot;
}): PublicSocialProofSnapshot | undefined => {
  if (article?.documentId === documentId) {
    return {
      documentId,
      explorerCount: article.socialProof.explorerCount,
      helpfulCount: article.socialProof.helpfulCount,
      viewCount: article.socialProof.viewCount,
    };
  }

  return previous?.documentId === documentId ? previous : undefined;
};

export const resolvePersonalArticleInteraction = (
  article?: InsightMapArticle,
) =>
  article
    ? {
        helpfulByMe: article.socialProof.helpfulByMe,
        state: article.state,
      }
    : null;

export default function InsightArticleActions({
  articleSlug,
  documentId,
  memberId,
  context,
}: {
  articleSlug: string;
  documentId: string;
  memberId?: number;
  context?: InsightArticleContext;
}) {
  const map = useInsightMapQuery();
  const helpful = useInsightHelpfulMutation();
  const progress = useInsightProgressMutation();
  const recordProgress = progress.mutate;
  const showToast = useToastStore((state) => state.showToast);
  const completionRequested = useRef(false);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const article = useMemo(
    () =>
      map.data?.islands
        .flatMap((island) => island.articles)
        .find((item) => item.documentId === documentId),
    [documentId, map.data],
  );
  const publicSocialProofSnapshotRef =
    useRef<PublicSocialProofSnapshot>(undefined);
  const publicSocialProof = resolvePublicSocialProofSnapshot({
    article,
    documentId,
    previous: publicSocialProofSnapshotRef.current,
  });
  if (article) publicSocialProofSnapshotRef.current = publicSocialProof;
  const personalArticleInteraction = resolvePersonalArticleInteraction(article);
  const personalArticleState = personalArticleInteraction?.state;
  useEffect(() => {
    recordInsightView(documentId).catch(() => undefined);
  }, [documentId]);
  const toggleHelpful = () => {
    if (!memberId) {
      showToast('로그인하면 도움됨을 남길 수 있어요.', 'error');
      return;
    }
    if (!personalArticleInteraction) {
      showToast('읽기 상태를 다시 불러오고 있어요.', 'error');
      return;
    }
    const nextHelpful = !personalArticleInteraction.helpfulByMe;
    helpful.mutate(
      { documentId, helpful: nextHelpful },
      {
        onSuccess: () => {
          sendGTMEvent({
            event: 'helpful_click',
            article_slug: articleSlug,
            action: nextHelpful ? 'add' : 'remove',
          });
        },
        onError: () => showToast('도움됨을 반영하지 못했어요.', 'error'),
      },
    );
  };
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (
      !sentinel ||
      (memberId && (!personalArticleState || personalArticleState === 'READ'))
    )
      return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;

        if (!memberId) {
          // 회장 지시(2026-09-17): 다 내렸을 때 컨페티. 비로그인도 여기까지
          // 왔다는 건 본문 끝 sentinel 에 닿았다는 뜻이라 똑같이 축하한다.
          triggerReadCelebration(documentId);
          observer.disconnect();
          return;
        }

        if (completionRequested.current) return;
        completionRequested.current = true;
        recordProgress(documentId, {
          onSuccess: () => {
            showToast('여기까지 읽은 기록을 남겼어요.', 'success');
            // 완독 토스트는 위에서 이미 낸다 — 컨페티만 세션당 1회 더한다
            // (기존 markInsightRead/recordProgress 완료 지점과 합침,
            // 회장 지시 2026-09-17 ask 2).
            triggerReadCelebration(documentId);
          },
          onError: () => {
            completionRequested.current = false;
            showToast('완독 기록을 남기지 못했어요.', 'error');
          },
        });
      },
      { threshold: 0.7 },
    );
    observer.observe(sentinel);

    return () => observer.disconnect();
  }, [personalArticleState, documentId, memberId, recordProgress, showToast]);
  return (
    <section
      ref={sentinelRef}
      data-testid="insight-completion-sentinel"
      className="mt-500 rounded-250 border border-border-subtle bg-background-alternative p-200"
    >
      <div className="flex flex-wrap items-center justify-between gap-150">
        <div>
          <h2 className="font-designer-15b text-text-strong">이 편의 기록</h2>
          <p className="font-designer-12r text-text-subtle mt-50 inline-flex flex-wrap items-center gap-125">
            <span className="inline-flex items-center gap-25">
              <Users className="size-150" aria-hidden />
              지나간 사람 {publicSocialProof?.explorerCount ?? 0}
            </span>
            <span>조회 {publicSocialProof?.viewCount ?? 0}</span>
            <span>도움됨 {publicSocialProof?.helpfulCount ?? 0}</span>
          </p>
        </div>
        <div className="flex flex-wrap gap-75">
          <SaveResourceButton
            resourceKey={documentId}
            resourceType={SAVED_RESOURCE_TYPE.INSIGHT_ARTICLE}
            showLabel={true}
          />
          <ToggleButton
            pressed={personalArticleInteraction?.helpfulByMe ?? false}
            disabled={
              helpful.isPending ||
              (memberId !== undefined && !personalArticleInteraction)
            }
            onPressedChange={toggleHelpful}
            size="sm"
            variant="round"
            className={cn(
              'font-designer-12b inline-flex min-h-550 items-center gap-50 rounded-200 border px-125 py-75',
              personalArticleInteraction?.helpfulByMe
                ? 'data-[state=on]:border-border-brand data-[state=on]:bg-background-accent-rose-subtle data-[state=on]:text-text-brand'
                : 'data-[state=off]:border-border-subtle data-[state=off]:bg-background-default data-[state=off]:text-text-subtle',
            )}
          >
            <ThumbsUp className="size-150" aria-hidden />
            도움됐어요
          </ToggleButton>
        </div>
      </div>
      {!memberId && (
        <div className="mt-150 rounded-150 border border-border-subtle bg-background-default p-150">
          <p className="font-designer-13b text-text-strong">
            첫 편은 여기까지 전부 열려 있습니다.
          </p>
          <p className="font-designer-12r mt-50 text-text-subtle">
            로그인하면 읽은 자리를 이어서 기록해요.
          </p>
          <Button
            asChild
            color="primary"
            size="large"
            className="mt-175 min-h-600 w-full"
          >
            <Link href="/login">3초 로그인 →</Link>
          </Button>
        </div>
      )}
      {context && <InsightContinuation context={context} />}
    </section>
  );
}
