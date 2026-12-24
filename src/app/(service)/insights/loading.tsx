import SurfacePanel from '@/components/common/ui/surface-panel';

export default function InsightsLoading() {
  return (
    <div className="mx-auto w-full max-w-7xl px-200 py-400 sm:px-300 sm:py-500 xl:px-400 xl:py-600">
      <SurfacePanel
        as="section"
        radius="lg"
        className="p-300"
        aria-label="인사이트를 불러오는 중"
      >
        <div className="bg-background-disabled h-250 w-1/3 animate-pulse rounded-100" />
        <div className="mt-200 grid gap-100 md:grid-cols-3">
          {Array.from({ length: 3 }, (_, index) => (
            <div
              key={index}
              className="bg-background-disabled h-2400 animate-pulse rounded-150"
            />
          ))}
        </div>
      </SurfacePanel>
    </div>
  );
}
