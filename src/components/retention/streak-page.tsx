'use client';

import type { LucideIcon } from 'lucide-react';
import {
  BookOpen,
  Check,
  Clock,
  Flame,
  Snowflake,
  Sprout,
  Trophy,
} from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/components/common/ui/(shadcn)/lib/utils';
import { RetentionPage } from '@/components/retention/retention-shell';
import {
  StreakLoadError,
  StreakSkeleton,
} from '@/components/retention/streak-load-states';
import { useStreakQuery } from '@/hooks/queries/retention/use-retention-queries';
import type { StreakStatus } from '@/types/retention/contracts';

/* 02 스트릭 위젯 (프로토타입 02-streak-widget.html 이식) — 손실회피·목표구배·Zeigarnik */

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];
const MILESTONES: Array<{ day: 3 | 7 | 14; Icon: LucideIcon }> = [
  { day: 3, Icon: Sprout },
  { day: 7, Icon: Flame },
  { day: 14, Icon: Trophy },
];

export default function StreakPage() {
  const { data: streak, isError, refetch } = useStreakQuery();

  // 받은 기록이 없으면 숫자를 하나도 그리지 않는다(로딩 = 뼈대, 실패 = 다시 시도).
  if (!streak) {
    return (
      <RetentionPage>
        {isError ? (
          <StreakLoadError onRetry={() => refetch()} />
        ) : (
          <StreakSkeleton />
        )}
      </RetentionPage>
    );
  }

  return <StreakContent streak={streak} />;
}

// 서버의 week 는 "6일 전 ~ 오늘"이라 마지막 칸이 오늘이고 요일은 날짜에서 읽는다.
const weekdayLabel = (isoDate: string) =>
  WEEKDAYS[new Date(`${isoDate}T00:00:00Z`).getUTCDay()];

function StreakContent({ streak }: { streak: StreakStatus }) {
  // 서버 값만으로는 새 회원과 끊긴 회원을 가를 수 없어 0일 문구는 둘 다에게 맞게 쓴다.
  const empty = streak.streakCount === 0;
  const risk = !empty && streak.atRisk && !streak.todayCompleted;

  const greet = empty
    ? '오늘부터 시작해요'
    : risk
      ? '오늘 아직 안 왔어요'
      : streak.todayCompleted
        ? '오늘도 이어가고 있어요'
        : '오늘도 한 칸씩';
  const message = empty
    ? '오늘 1강을 들으면 연속 학습 1일이 시작돼요.'
    : risk
      ? '스트릭이 오늘 끊길 수 있어요. 자정까지 1강만 들으면 그대로 이어져요.'
      : streak.todayCompleted
        ? streak.nextMilestone
          ? `딱 ${streak.nextMilestone - streak.streakCount}일이면 ${streak.nextMilestone}일 마일스톤! 오늘 학습을 마쳤어요.`
          : '오늘 학습을 마쳤어요. 내일도 만나요.'
        : '오늘 1강만 들으면 이번 주도 그대로 지켜요.';

  return (
    <RetentionPage>
      <div className="lg:grid lg:grid-cols-[1.04fr_0.96fr] lg:items-start lg:gap-350">
        {/* 스트릭 히어로 */}
        <section
          className={cn(
            'relative overflow-hidden rounded-300 p-350 text-text-inverse lg:p-500',
            empty
              ? 'bg-linear-to-br from-gray-800 to-gray-700'
              : 'bg-linear-to-br from-orange-500 to-rose-500',
          )}
        >
          {!empty && (
            <div
              className="absolute inset-0 z-0 bg-background-dimmer/50"
              aria-hidden
            />
          )}
          {streak.freezeCount > 0 && !empty && (
            <span className="absolute top-250 right-250 z-10 inline-flex items-center gap-75 rounded-full bg-background-dimmer/25 px-150 py-75 font-designer-12b font-extrabold backdrop-blur-sm">
              <Snowflake className="size-150" aria-hidden /> 프리즈{' '}
              {streak.freezeCount}
            </span>
          )}
          <div className="relative z-10 flex items-end gap-175">
            <Flame
              className={cn('size-500', empty && 'opacity-60')}
              aria-hidden
            />
            <div>
              <strong className="block text-[54px] leading-none font-black tracking-[-0.03em] tabular-nums">
                {empty ? 0 : streak.streakCount}
              </strong>
              <span className="text-[15px] font-bold text-text-inverse">
                일 연속 학습
              </span>
            </div>
          </div>
          <p className="relative z-10 mt-125 text-[16px] font-black tracking-[-0.02em]">
            {greet}
          </p>
          <p className="relative z-10 mt-100 text-[14px] leading-[1.6] font-medium text-text-inverse">
            {message}
          </p>
          <div className="relative z-10 mt-350 grid grid-cols-7 gap-75">
            {streak.week.map((day, index) => {
              const label = weekdayLabel(day.date);
              const done = day.done && !empty;
              const isToday = index === streak.week.length - 1;
              return (
                <div key={label} className="flex flex-col items-center gap-75">
                  <span
                    className={cn(
                      'grid aspect-square w-full place-items-center rounded-full font-designer-12b font-black',
                      done
                        ? 'bg-background-default text-text-brand-strong'
                        : isToday
                          ? 'border-2 border-dashed border-border-inverse/70 text-text-inverse'
                          : 'bg-background-dimmer/25 text-text-inverse',
                    )}
                  >
                    {done ? <Check className="size-175" aria-hidden /> : '·'}
                  </span>
                  <span className="font-designer-12b font-bold text-text-inverse">
                    {label}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* 사이드: 오늘 할 것 + 마일스톤 + 프리즈 */}
        <div className="mt-250 flex flex-col gap-200 lg:mt-0">
          <CtaCard
            empty={empty}
            risk={risk}
            completed={streak.todayCompleted}
          />

          <div className="rounded-250 border border-gray-200 bg-white p-300">
            <p className="mb-200 font-designer-12b font-black tracking-[0.06em] text-gray-400 uppercase">
              마일스톤
            </p>
            <div className="flex items-center">
              {MILESTONES.map((m, i) => {
                const reached = streak.streakCount >= m.day && !empty;
                const isNext = m.day === streak.nextMilestone && !empty;
                return (
                  <div
                    key={m.day}
                    className="flex flex-1 items-center last:flex-none"
                  >
                    <div className="flex flex-col items-center gap-75">
                      <span
                        className={cn(
                          'grid size-500 place-items-center rounded-full text-[16px]',
                          reached
                            ? 'bg-rose-500 text-white'
                            : isNext
                              ? 'bg-rose-50 text-rose-500 ring-2 ring-rose-200'
                              : 'bg-gray-100 text-gray-400',
                        )}
                      >
                        <m.Icon className="size-250" aria-hidden />
                      </span>
                      <span className="font-designer-12b font-extrabold">
                        {m.day}일
                      </span>
                      <span
                        className={cn(
                          'font-designer-12b font-bold',
                          reached
                            ? 'text-green-700'
                            : isNext
                              ? 'text-rose-600'
                              : 'text-gray-400',
                        )}
                      >
                        {reached
                          ? '달성'
                          : isNext
                            ? streak.nextMilestone
                              ? `D-${streak.nextMilestone - streak.streakCount}`
                              : '다음'
                            : '잠김'}
                      </span>
                    </div>
                    {i < MILESTONES.length - 1 && (
                      <span className="mx-100 mb-450 h-50 flex-1 overflow-hidden rounded-full bg-gray-100">
                        <span
                          className={cn(
                            'block h-full rounded-full bg-rose-500',
                            streak.streakCount >= MILESTONES[i + 1].day
                              ? 'w-full'
                              : reached
                                ? 'w-1/2'
                                : 'w-0',
                          )}
                        />
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
            <p className="mt-200 font-designer-13r leading-[1.5] text-gray-600">
              {empty
                ? '3일 연속이면 프리즈 1개를 드려요.'
                : streak.nextMilestone
                  ? `${streak.nextMilestone}일 마일스톤까지 ${streak.nextMilestone - streak.streakCount}일 남았어요. 달성하면 다음 기수 우선 초대!`
                  : '숫자가 아니라, 내 리듬을 지키는 작은 약속이에요.'}
            </p>
          </div>

          <div className="rounded-250 border border-gray-200 bg-white p-300">
            <div className="flex items-center gap-100">
              <Snowflake className="size-225 text-blue-500" aria-hidden />
              <strong className="text-[14px]">
                스트릭 프리즈 {streak.freezeCount}개
              </strong>
            </div>
            <p className="mt-100 font-designer-13r leading-[1.5] text-gray-600">
              3일 연속 기록하면 무료 프리즈가 생겨요. 하루 놓쳐도 스트릭을
              지켜줘요.
            </p>
          </div>
        </div>
      </div>
    </RetentionPage>
  );
}

function CtaCard({
  empty,
  risk,
  completed,
}: {
  empty: boolean;
  risk: boolean;
  completed: boolean;
}) {
  const Ico = empty ? Sprout : risk ? Clock : BookOpen;
  const title = empty
    ? '오늘부터 1일 쌓기'
    : risk
      ? '오늘 학습하면 스트릭 유지'
      : completed
        ? '오늘 학습 완료'
        : '오늘 학습하고 기록하기';
  const desc = empty
    ? '1강이면 기록이 시작돼요'
    : risk
      ? '1강만 들으면 그대로 이어져요'
      : '글과 강의를 이어서 볼 수 있어요';
  const go = empty ? '시작' : risk ? '지금 1강' : completed ? '복습' : '학습';
  return (
    <Link
      href="/insights"
      className={cn(
        'flex items-center gap-175 rounded-250 border p-300 transition-colors',
        risk
          ? 'border-orange-200 bg-orange-50'
          : 'border-gray-200 bg-white hover:border-rose-300',
      )}
    >
      <span
        className={cn(
          'grid size-500 flex-none place-items-center rounded-150 text-white',
          risk
            ? 'bg-orange-500'
            : empty
              ? 'bg-linear-to-br from-orange-500 to-rose-500'
              : 'bg-rose-500',
        )}
      >
        <Ico className="size-250" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <strong className="block text-[15px] font-extrabold tracking-[-0.02em]">
          {title}
        </strong>
        <span className="mt-25 block font-designer-12m font-medium text-gray-600">
          {desc}
        </span>
      </span>
      <span
        className={cn(
          'grid h-450 flex-none place-items-center rounded-125 px-175 font-designer-13b font-bold text-white',
          risk ? 'bg-orange-500' : 'bg-rose-500',
        )}
      >
        {go}
      </span>
    </Link>
  );
}
