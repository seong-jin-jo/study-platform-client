import { ChevronRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { cn } from '@/components/common/ui/(shadcn)/lib/utils';
import type { HomeDiscoveryFeed } from '@/types/retention/contracts';

type InsightItem = Extract<
  HomeDiscoveryFeed['items'][number],
  { type: 'INSIGHT_ARTICLE' }
>;

// 비회원 피드는 공개 API(public-feed)의 topInsights 로 인사이트 카드를 흉내 낸다.
// 이 목록은 인사이트 글이 아니라 커뮤니티 글 id 라서 slug 가 숫자 id 로 채워지고,
// /insights/<숫자> 는 404 다(2026-12-01 스테이징 /insights/432). 진짜 slug 가 있는
// 인사이트만 추천 칸에 올린다.
export const hasInsightSlug = (slug: string) => /\D/.test(slug);

export default function HomeRecommendationSlot({
  items,
}: {
  items: HomeDiscoveryFeed['items'];
}) {
  const insight = items.find(
    (item): item is InsightItem =>
      item.type === 'INSIGHT_ARTICLE' && hasInsightSlug(item.slug),
  );

  return (
    <aside
      className={cn(
        'min-h-home-ad-slot rounded-200 border p-200',
        insight
          ? 'border-home-card-line bg-white'
          : 'border-dashed border-gray-300 bg-gray-50',
      )}
      aria-label="콘텐츠 추천 자리"
      data-testid="home-recommendation-slot"
    >
      <span className="inline-flex rounded-full border border-gray-300 bg-white px-100 py-50 font-designer-12b font-black text-gray-600">
        {insight ? '제로원이 고른 글' : '이 자리'}
      </span>
      {insight ? (
        <Link
          href={`/insights/${encodeURIComponent(insight.slug)}`}
          className="mt-125 flex items-center gap-150"
        >
          {insight.coverUrl && (
            <span className="relative size-800 flex-none overflow-hidden rounded-150 bg-gray-100">
              <Image
                src={insight.coverUrl}
                alt=""
                fill
                sizes="64px"
                unoptimized
                className="object-cover"
              />
            </span>
          )}
          <span className="min-w-0 flex-1">
            <b className="line-clamp-2 block text-[14px] leading-[1.42] font-extrabold tracking-[-0.02em] text-gray-900">
              {insight.title}
            </b>
            <span className="mt-50 line-clamp-2 block font-designer-12m leading-[1.55] font-semibold text-gray-600">
              인사이트 · 방금 읽은 글 다음에 보면 좋아요
            </span>
          </span>
          <ChevronRight className="size-200 flex-none text-gray-400" />
        </Link>
      ) : (
        <p className="mt-125 font-designer-12b leading-[1.65] font-bold text-gray-500">
          <b className="text-gray-800">여기는 나중에 채워질 자리예요.</b> 자리는
          미리 잡아 두었습니다.
        </p>
      )}
    </aside>
  );
}
