// 주차별 결과물 견본. 이미지가 아니라 실무 양식 그대로 그린 컴포넌트다.
// 견본 서비스 = "모임 출석 체크"(가상). 실제 학생 기록이 아니다.
import type { ReactNode } from 'react';
import { cn } from '@/components/common/ui/(shadcn)/lib/utils';
import type { EvalResult, WeekId } from './challenge-content';

function SampleFrame({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <figure
      className={cn(
        'flex w-full flex-col overflow-hidden rounded-200 border border-gray-200 bg-white',
        className,
      )}
    >
      <figcaption className="flex items-center justify-between gap-150 border-b border-gray-100 bg-gray-50 px-200 py-100">
        <span className="truncate text-[12px] font-semibold text-gray-600 md:text-[13px]">
          {label}
        </span>
        <span className="shrink-0 rounded-full bg-gray-900 px-100 py-25 text-[12px] font-semibold text-white">
          견본
        </span>
      </figcaption>
      <div className="flex flex-col gap-200 p-250">{children}</div>
    </figure>
  );
}

function MiniLabel({ children }: { children: ReactNode }) {
  return (
    <span className="text-[12px] font-bold uppercase tracking-[0.4px] text-gray-400">
      {children}
    </span>
  );
}

export function ResultChip({ result }: { result: EvalResult }) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center rounded-full px-125 py-25 text-[12px] font-bold',
        result === '통과' && 'bg-green-50 text-green-700',
        result === '보완' && 'bg-orange-50 text-orange-600',
        result === '실패' && 'bg-red-50 text-red-600',
      )}
    >
      {result}
    </span>
  );
}

/* 1주차: 내 저장소 README + CLAUDE.md (세트 전체에서 GitHub 화면은 이 주 한 번) */
function Week1Mock() {
  return (
    <div className="grid w-full gap-200 lg:grid-cols-2">
      <SampleFrame label="github.com/student-a/attendance · README.md">
        <div className="flex flex-wrap items-center gap-100 text-[12px] text-gray-500">
          <span className="rounded-100 border border-gray-200 px-100 py-25 font-semibold text-gray-700">
            main
          </span>
          <span>커밋 1개 · first commit: 저장소 시작</span>
        </div>
        <div className="flex flex-col gap-100 border-t border-gray-100 pt-200">
          <p className="text-[17px] font-bold text-gray-900">모임 출석 체크</p>
          <p className="text-[13px] leading-[1.6] text-gray-600">
            동네 스터디 모임의 출석을 버튼 한 번으로 남기는 서비스입니다.
          </p>
          <ul className="flex flex-col gap-50 text-[13px] text-gray-700">
            <li>· 만드는 사람: 학생A</li>
            <li>· 이번 주 목표: 에이전트 세팅, 용어 사전</li>
            <li>· docs/용어사전.md</li>
          </ul>
        </div>
      </SampleFrame>
      <SampleFrame label="CLAUDE.md">
        <pre className="overflow-x-auto whitespace-pre-wrap font-mono text-[12px] leading-[1.7] text-gray-700">
          {`# 이 저장소에서 Claude가 지킬 것
- 답은 한국어로, 바꾼 파일을 먼저 말한다
- 비밀 키는 코드에 쓰지 않는다
- 커밋 전에 테스트를 돌린다

## 훅
- 저장할 때 형식 맞추기 자동 실행`}
        </pre>
      </SampleFrame>
    </div>
  );
}

/* 2주차: 서비스 구조도 + 내 주소로 열린 첫 페이지 */
function Week2Mock() {
  const boxes = [
    { name: '브라우저', sub: '사용자가 버튼을 누름' },
    { name: 'Vercel', sub: '화면·서버 코드 실행' },
    { name: 'Supabase', sub: '출석 기록 저장(DB)' },
  ];
  return (
    <div className="grid w-full gap-200 lg:grid-cols-2">
      <SampleFrame label="docs/구조도.md · 서비스 구조도">
        <div className="flex flex-col items-stretch gap-100 md:flex-row md:items-center">
          {boxes.map((box, index) => (
            <div
              key={box.name}
              className="flex flex-col items-center gap-100 md:flex-1 md:flex-row"
            >
              <div className="flex w-full flex-col items-center gap-25 rounded-150 border-2 border-gray-800 bg-white px-150 py-150 text-center">
                <span className="text-[14px] font-bold text-gray-900">
                  {box.name}
                </span>
                <span className="text-[12px] leading-[1.4] text-gray-500">
                  {box.sub}
                </span>
              </div>
              {index < boxes.length - 1 && (
                <span
                  aria-hidden
                  className="text-[18px] font-bold text-rose-500 md:-rotate-90"
                >
                  ↓
                </span>
              )}
            </div>
          ))}
        </div>
        <p className="text-[12px] leading-[1.6] text-gray-500">
          요청: 브라우저 → Vercel → Supabase · 응답: 저장 결과가 거꾸로 돌아옴
        </p>
      </SampleFrame>
      <SampleFrame label="내 주소로 열린 첫 페이지">
        <div className="flex items-center gap-100 rounded-100 bg-gray-100 px-150 py-75">
          <span className="size-100 rounded-full bg-green-500" />
          <span className="truncate font-mono text-[12px] text-gray-700">
            https://attendance-a.vercel.app
          </span>
        </div>
        <div className="flex flex-col items-center gap-150 rounded-150 border border-dashed border-gray-300 px-200 py-300 text-center">
          <span className="text-[16px] font-bold text-gray-900">
            오늘 스터디 출석
          </span>
          <span className="rounded-100 bg-rose-500 px-300 py-100 text-[13px] font-semibold text-white">
            출석하기
          </span>
          <span className="text-[12px] text-gray-500">
            DB 첫 행 저장됨 · 12/27 21:04
          </span>
        </div>
      </SampleFrame>
    </div>
  );
}

/* 3주차: PRD 한 장 + 유저 플로우 + 와이어프레임 3화면 */
function Week3Mock() {
  const flow = ['모임 입장', '출석 버튼', '출석 완료', '이번 달 기록'];
  const screens = [
    { title: '모임 목록', lines: 3 },
    { title: '출석', lines: 1, cta: true },
    { title: '내 기록', lines: 4 },
  ];
  return (
    <div className="grid w-full gap-200 lg:grid-cols-3">
      <SampleFrame label="docs/PRD.md" className="lg:col-span-1">
        <div className="flex flex-col gap-150 text-[13px] leading-[1.55] text-gray-700">
          <div className="flex flex-col gap-25">
            <MiniLabel>문제</MiniLabel>
            <span>출석을 단톡방에 손으로 적어서 누가 왔는지 헷갈림</span>
          </div>
          <div className="flex flex-col gap-25">
            <MiniLabel>대상</MiniLabel>
            <span>10명 안팎의 동네 스터디 모임장</span>
          </div>
          <div className="flex flex-col gap-25">
            <MiniLabel>핵심 기능 3개</MiniLabel>
            <span>1. 버튼 출석 2. 월별 기록 3. 결석 알림</span>
          </div>
          <div className="flex flex-col gap-25">
            <MiniLabel>이번에 안 할 것</MiniLabel>
            <span className="text-gray-500 line-through decoration-gray-400">
              결제, 채팅
            </span>
          </div>
        </div>
      </SampleFrame>
      <SampleFrame label="유저 플로우" className="lg:col-span-1">
        <ol className="flex flex-col gap-75">
          {flow.map((step, index) => (
            <li key={step} className="flex flex-col items-start gap-75">
              <span className="flex w-full items-center gap-100 rounded-100 border border-gray-300 px-150 py-100 text-[13px] font-semibold text-gray-800">
                <span className="flex size-250 shrink-0 items-center justify-center rounded-full bg-gray-900 text-[12px] text-white">
                  {index + 1}
                </span>
                {step}
              </span>
              {index < flow.length - 1 && (
                <span aria-hidden className="pl-200 text-[14px] text-gray-400">
                  ↓
                </span>
              )}
            </li>
          ))}
        </ol>
      </SampleFrame>
      <SampleFrame label="와이어프레임 3화면" className="lg:col-span-1">
        <div className="grid grid-cols-3 gap-100">
          {screens.map((screen) => (
            <div
              key={screen.title}
              className="flex aspect-[9/16] flex-col gap-75 rounded-100 border-2 border-gray-300 bg-gray-50 p-75"
            >
              <span className="text-[11px] font-bold text-gray-600">
                {screen.title}
              </span>
              {Array.from({ length: screen.lines }).map((_, i) => (
                <span
                  key={`${screen.title}-${String(i)}`}
                  className="h-100 w-full rounded-25 bg-gray-200"
                />
              ))}
              {screen.cta && (
                <span className="mt-auto h-250 w-full rounded-50 border-2 border-dashed border-gray-400" />
              )}
            </div>
          ))}
        </div>
      </SampleFrame>
    </div>
  );
}

/* 4주차: 기능 화면 전·후 + 이슈 3개 완료 */
function Week4Mock() {
  const issues = [
    '#4 출석 버튼 누르면 DB 저장',
    '#5 같은 날 두 번 출석 막기',
    '#6 이번 달 출석 횟수 보여 주기',
  ];
  return (
    <div className="grid w-full gap-200 lg:grid-cols-2">
      <SampleFrame label="핵심 기능 화면 · 전과 후">
        <div className="grid grid-cols-2 gap-150">
          <div className="flex flex-col gap-100 rounded-150 bg-gray-50 p-150">
            <MiniLabel>전</MiniLabel>
            <span className="rounded-100 bg-gray-300 py-100 text-center text-[12px] font-semibold text-gray-600">
              출석하기
            </span>
            <span className="text-[12px] leading-[1.5] text-red-600">
              눌러도 아무 일 없음
            </span>
          </div>
          <div className="flex flex-col gap-100 rounded-150 bg-green-50 p-150">
            <MiniLabel>후</MiniLabel>
            <span className="rounded-100 bg-rose-500 py-100 text-center text-[12px] font-semibold text-white">
              출석 완료 ✓
            </span>
            <span className="text-[12px] leading-[1.5] text-green-700">
              이번 달 7회 출석
            </span>
          </div>
        </div>
      </SampleFrame>
      <SampleFrame label="작업 목록 · 이슈">
        <ul className="flex flex-col gap-100">
          {issues.map((issue) => (
            <li
              key={issue}
              className="flex items-center gap-150 text-[13px] text-gray-700"
            >
              <span className="flex size-250 shrink-0 items-center justify-center rounded-50 bg-green-500 text-[12px] font-bold text-white">
                ✓
              </span>
              <span className="text-gray-500 line-through decoration-gray-300">
                {issue}
              </span>
            </li>
          ))}
        </ul>
        <p className="text-[12px] text-gray-500">3개 중 3개 완료</p>
      </SampleFrame>
    </div>
  );
}

/* 5주차: 테스트 케이스 표 + 버그 리포트 */
function Week5Mock() {
  const cases: {
    id: string;
    scenario: string;
    expected: string;
    pass: boolean;
  }[] = [
    {
      id: 'TC-01',
      scenario: '출석 버튼 누름',
      expected: '기록 1건 저장',
      pass: true,
    },
    {
      id: 'TC-02',
      scenario: '같은 날 다시 누름',
      expected: '"이미 출석" 안내',
      pass: true,
    },
    {
      id: 'TC-03',
      scenario: '휴대폰에서 열기',
      expected: '버튼이 화면 안에',
      pass: false,
    },
    {
      id: 'TC-04',
      scenario: '로그아웃 뒤 접속',
      expected: '로그인 화면으로',
      pass: true,
    },
  ];
  return (
    <div className="grid w-full gap-200 lg:grid-cols-5">
      <SampleFrame label="docs/QA.md · 테스트 케이스" className="lg:col-span-3">
        <div className="overflow-x-auto">
          <table className="w-full min-w-0 border-collapse text-left text-[12px] md:text-[13px]">
            <thead>
              <tr className="border-b border-gray-200 text-gray-500">
                <th className="py-75 pr-100 font-semibold">ID</th>
                <th className="py-75 pr-100 font-semibold">시나리오</th>
                <th className="py-75 pr-100 font-semibold">기대 결과</th>
                <th className="py-75 font-semibold">결과</th>
              </tr>
            </thead>
            <tbody>
              {cases.map((tc) => (
                <tr key={tc.id} className="border-b border-gray-100">
                  <td className="whitespace-nowrap py-100 pr-100 font-mono text-gray-500">
                    {tc.id}
                  </td>
                  <td className="py-100 pr-100 text-gray-800">{tc.scenario}</td>
                  <td className="py-100 pr-100 text-gray-600">{tc.expected}</td>
                  <td className="py-100">
                    <span
                      className={cn(
                        'rounded-50 px-75 py-25 font-mono text-[12px] font-bold',
                        tc.pass
                          ? 'bg-green-50 text-green-700'
                          : 'bg-red-50 text-red-600',
                      )}
                    >
                      {tc.pass ? 'PASS' : 'FAIL'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SampleFrame>
      <SampleFrame label="버그 리포트 #7" className="lg:col-span-2">
        <div className="flex flex-col gap-100 text-[13px] leading-[1.55] text-gray-700">
          <span className="w-fit rounded-50 bg-red-50 px-75 py-25 text-[12px] font-bold text-red-600">
            TC-03 FAIL
          </span>
          <div className="flex flex-col gap-25">
            <MiniLabel>재현</MiniLabel>
            <span>폭 390 화면에서 출석 버튼이 오른쪽으로 잘림</span>
          </div>
          <div className="flex flex-col gap-25">
            <MiniLabel>원인</MiniLabel>
            <span>버튼 너비를 고정값으로 둠</span>
          </div>
          <div className="flex flex-col gap-25">
            <MiniLabel>확인</MiniLabel>
            <span>고친 뒤 TC-03 다시 돌려 PASS</span>
          </div>
        </div>
      </SampleFrame>
    </div>
  );
}

/* 6주차: 개선 전후 + 릴리스 노트 v1.0 + 최종 디펜스 */
function Week6Mock() {
  return (
    <div className="grid w-full gap-200 lg:grid-cols-3">
      <SampleFrame label="개선 전후 · 사용자 의견 반영">
        <div className="flex flex-col gap-100 text-[13px] text-gray-700">
          <MiniLabel>받은 의견</MiniLabel>
          <span>“누가 아직 안 왔는지 한눈에 보고 싶어요”</span>
          <div className="grid grid-cols-2 gap-100 pt-50">
            <span className="rounded-100 bg-gray-50 p-100 text-center text-[12px] text-gray-500">
              전: 출석자만 표시
            </span>
            <span className="rounded-100 bg-green-50 p-100 text-center text-[12px] font-semibold text-green-700">
              후: 미출석자 함께
            </span>
          </div>
        </div>
      </SampleFrame>
      <SampleFrame label="RELEASE.md · v1.0">
        <ul className="flex flex-col gap-75 text-[13px] leading-[1.5] text-gray-700">
          <li>
            <span className="font-semibold text-gray-900">추가</span> 미출석자
            보기
          </li>
          <li>
            <span className="font-semibold text-gray-900">고침</span> 휴대폰
            버튼 잘림(#7)
          </li>
          <li>
            <span className="font-semibold text-gray-900">다음</span> 결석 알림
          </li>
        </ul>
      </SampleFrame>
      <SampleFrame label="최종 디펜스 · 5분 구술">
        <div className="flex flex-col gap-100 text-[13px] leading-[1.55] text-gray-700">
          <span className="rounded-100 bg-gray-900 px-150 py-100 text-[12px] text-white">
            Q. 가장 어려웠던 결정은?
          </span>
          <span className="rounded-100 bg-gray-100 px-150 py-100 text-[12px]">
            A. 결제를 뺀 것. 모임장 10명에게 물어보니 출석이 먼저였습니다.
          </span>
          <span className="flex items-center gap-100 text-[12px] text-gray-500">
            결과 <ResultChip result="통과" /> → 수료증 발급
          </span>
        </div>
      </SampleFrame>
    </div>
  );
}

export function WeekArtifactMock({ week }: { week: WeekId }) {
  switch (week) {
    case 1:
      return <Week1Mock />;
    case 2:
      return <Week2Mock />;
    case 3:
      return <Week3Mock />;
    case 4:
      return <Week4Mock />;
    case 5:
      return <Week5Mock />;
    case 6:
      return <Week6Mock />;
    default:
      return null;
  }
}
