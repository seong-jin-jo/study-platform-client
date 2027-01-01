'use client';

import { sendGTMEvent } from '@next/third-parties/google';
import { ThumbsUp } from 'lucide-react';
import ShareButton from '@/components/common/share/share-button';
import { cn } from '@/components/common/ui/(shadcn)/lib/utils';
import ToggleButton from '@/components/common/ui/toggle/button';
import { resolvePersonalArticleInteraction } from '@/components/insights/insight-article-actions';
import SaveResourceButton from '@/components/saved-resource/save-resource-button';
import {
  useInsightHelpfulMutation,
  useInsightMapQuery,
} from '@/hooks/queries/insights/use-insight-worldmap-query';
import { useToastStore } from '@/stores/use-toast-store';
import { SAVED_RESOURCE_TYPE } from '@/types/saved-resource';

// ── ArticleTopActions (핫픽스 2026-09-17 ask 2) ───────────────────────────
// 시안처럼 히어로 두 칸 바로 아래에 저장·도움됐어요를 둔다. 하단
// InsightArticleActions 와 "같은 상태를 공유"해야 하므로 별도 로컬 상태를
// 두지 않고, 그 컴포넌트와 똑같이 useInsightMapQuery/useInsightHelpfulMutation
// 을 이 컴포넌트 자신 안에서 호출한다 — TanStack Query 가 같은 queryKey 로
// 캐시를 공유하므로 한쪽에서 mutate 하면 다른 쪽도 그 캐시 갱신으로 자동
// 리렌더된다(추가 배선 없이 "공유"가 성립). SaveResourceButton 도 같은
// resourceKey 로 이미 쿼리 캐시를 공유하는 컴포넌트라 그대로 재사용한다.
export function ArticleTopActions({
  articleSlug,
  documentId,
  memberId,
}: {
  articleSlug: string;
  documentId: string;
  memberId?: number;
}) {
  const map = useInsightMapQuery();
  const helpful = useInsightHelpfulMutation();
  const showToast = useToastStore((state) => state.showToast);

  const article = map.data?.islands
    .flatMap((island) => island.articles)
    .find((item) => item.documentId === documentId);
  const personalInteraction = resolvePersonalArticleInteraction(article);

  const toggleHelpful = () => {
    if (!memberId) {
      showToast('로그인하면 도움됨을 남길 수 있어요.', 'error');
      return;
    }
    if (!personalInteraction) {
      showToast('읽기 상태를 다시 불러오고 있어요.', 'error');
      return;
    }
    const nextHelpful = !personalInteraction.helpfulByMe;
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

  return (
    <div className="acts flex items-center gap-75">
      <SaveResourceButton
        resourceKey={documentId}
        resourceType={SAVED_RESOURCE_TYPE.INSIGHT_ARTICLE}
        showLabel
      />
      <ToggleButton
        pressed={personalInteraction?.helpfulByMe ?? false}
        disabled={
          helpful.isPending || (memberId !== undefined && !personalInteraction)
        }
        onPressedChange={toggleHelpful}
        size="sm"
        variant="round"
        // 하단 InsightArticleActions 에도 같은 문구의 "도움됐어요" 버튼이
        // 있어 Playwright getByRole(name:'도움됐어요', exact) 가 두 개를
        // 찾아 strict-mode 위반을 냈다(SPRINT8 TC-S8-GH-018 실측, 2026-09-17
        // CI). aria-label 로 접근성 이름만 구분하고 화면 문구는 시안대로
        // 그대로 "도움됐어요"를 보여준다.
        aria-label="상단 도움됐어요"
        className={cn(
          'font-designer-12b inline-flex min-h-550 items-center gap-50 border px-125 py-75',
          personalInteraction?.helpfulByMe
            ? 'data-[state=on]:border-border-brand data-[state=on]:bg-background-accent-rose-subtle data-[state=on]:text-text-brand'
            : 'data-[state=off]:border-border-subtle data-[state=off]:bg-background-default data-[state=off]:text-text-subtle',
        )}
      >
        <ThumbsUp className="size-150" aria-hidden />
        도움됐어요
      </ToggleButton>
      <ShareButton
        surface="insight_article"
        path={`/insights/${articleSlug}`}
      />
    </div>
  );
}
