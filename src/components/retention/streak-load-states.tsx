import Button from '@/components/common/ui/button';
import { Skeleton } from '@/components/common/ui/loading-skeleton';

/* 스트릭 기록을 받기 전과 못 받았을 때의 화면. 숫자를 그리지 않는다. */

export function StreakSkeleton() {
  return (
    <output
      aria-label="스트릭을 불러오는 중"
      className="block lg:grid lg:grid-cols-[1.04fr_0.96fr] lg:items-start lg:gap-350"
    >
      <Skeleton className="h-3750 rounded-300 bg-gray-200" />
      <div className="mt-250 flex flex-col gap-200 lg:mt-0">
        <Skeleton className="h-1000 rounded-250 bg-gray-200" />
        <Skeleton className="h-2000 rounded-250 bg-gray-200" />
        <Skeleton className="h-1250 rounded-250 bg-gray-200" />
      </div>
    </output>
  );
}

export function StreakLoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <div
      role="alert"
      className="flex w-full flex-col items-center gap-200 rounded-200 border border-gray-200 bg-white px-300 py-500 text-center"
    >
      <strong className="font-designer-14b text-gray-800">
        스트릭을 못 불러왔어요.
      </strong>
      <Button type="button" color="outlined" size="small" onClick={onRetry}>
        다시 시도
      </Button>
    </div>
  );
}
