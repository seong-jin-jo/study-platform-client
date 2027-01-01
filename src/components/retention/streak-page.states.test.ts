import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { StreakStatus } from '@/types/retention/contracts';
import StreakPage from './streak-page';

const query = vi.hoisted(() => ({
  current: {} as { data?: unknown; isError: boolean; refetch: () => void },
}));

vi.mock('@/hooks/queries/retention/use-retention-queries', () => ({
  useStreakQuery: () => query.current,
}));

// 2027-01-02 은 토요일. 서버는 6일 전부터 오늘까지를 순서대로 준다.
const DATES = [
  '2026-12-27',
  '2026-12-28',
  '2026-12-29',
  '2026-12-30',
  '2026-12-31',
  '2027-01-01',
  '2027-01-02',
];

const status = (count: number, done: boolean[] = []): StreakStatus => ({
  streakCount: count,
  todayCompleted: done[6] ?? false,
  week: DATES.map((date, i) => ({ date, done: done[i] ?? false })),
  freezeCount: 0,
  nextMilestone: 3,
  milestoneReached: [],
  atRisk: count > 0 && !done[6],
});

const render = (data: StreakStatus | undefined, isError = false) => {
  query.current = { data, isError, refetch: vi.fn() };
  const html = renderToStaticMarkup(createElement(StreakPage));
  return { html, text: html.replace(/<[^>]*>/g, ' ') };
};

/* 예전 예시 값(6일, 프리즈 1, L12 강의)이 화면 글자에 없어야 한다. */
const EXAMPLE_TRACES = /(^|\D)6\s*일|프리즈\s*1개\s*$|L12|카카오|8분|예시/;

describe('스트릭 화면 상태별 표시', () => {
  beforeEach(() => vi.clearAllMocks());

  it('P0026-1 로딩 중에는 뼈대만 보이고 숫자가 하나도 없다', () => {
    const { html, text } = render(undefined);
    expect(html).toContain('aria-label="스트릭을 불러오는 중"');
    expect(text.trim()).toBe('');
  });

  it('P0026-2 실패하면 안내와 다시 시도만 보인다', () => {
    const { text } = render(undefined, true);
    expect(text.replace(/\s+/g, ' ').trim()).toBe(
      '스트릭을 못 불러왔어요. 다시 시도',
    );
  });

  it('P0026-3 기록 0건은 0일 시작 상태이고 놓쳤다고 말하지 않는다', () => {
    const { text } = render(status(0));
    expect(text).toContain('오늘부터 시작해요');
    expect(text).toContain('스트릭 프리즈 0개');
    expect(text).not.toMatch(/놓쳤|리셋|다 썼|다시 1일/);
    expect(text).not.toMatch(EXAMPLE_TRACES);
  });

  it('P0026-4 정상 기록은 받은 값만 보이고 마지막 칸이 오늘 요일이다', () => {
    const { html, text } = render(
      status(2, [false, false, false, false, true, true, false]),
    );
    expect(text).toMatch(/ 2\s+일 연속 학습/);
    expect(text).not.toMatch(EXAMPLE_TRACES);
    const labels = [...html.matchAll(/>([일월화수목금토])<\/span>/g)].map(
      (m) => m[1],
    );
    expect(labels).toEqual(['일', '월', '화', '수', '목', '금', '토']);
  });

  it('P0026-5 다시 가져오기만 실패하면 받아 둔 실제 기록을 계속 보여 준다', () => {
    const { text } = render(status(2), true);
    expect(text).toMatch(/ 2\s+일 연속 학습/);
    expect(text).not.toContain('못 불러왔어요');
  });
});
