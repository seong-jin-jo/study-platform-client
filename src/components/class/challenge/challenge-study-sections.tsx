// 5기 v0.8.0 추가 칸: 철학, 얻는 것, 노션으로 공부하는 방법, 다른 점.
// v0.9.0(2027-01-02 회장 피드백): 전후 비교, 얻는 것 그림, 피드백 실물 모양, AI·인강 비교표.
// 노션 화면은 실제 템플릿 구성을 옮긴 견본(학생A).
import Image from 'next/image';
import type { ReactNode } from 'react';
import { ResultChip } from './challenge-artifact-mocks';
import { SectionHeading } from './challenge-sections';
import {
  BEFORE_AFTER,
  DIFF_NOTE,
  DIFF_ROWS,
  GAINS,
  MARKET_FACTS,
  PHILOSOPHY_LINE,
  QNA_SAMPLE,
} from './challenge-content';

export function ChallengePhilosophySection() {
  return (
    <section className="w-full bg-gray-900 px-300 py-1000 md:py-1500">
      <div className="mx-auto flex max-w-page flex-col items-center gap-500">
        <SectionHeading
          invert
          label="왜 이렇게 하나요"
          title={'AI를 지휘하고\n결과에 책임지는 사람으로'}
        />
        <ul className="grid w-full gap-200 md:grid-cols-3 lg:w-10/12">
          {MARKET_FACTS.map((fact) => (
            <li
              key={fact.value}
              className="flex flex-col gap-75 border-t border-white/20 pt-250"
            >
              <span className="text-[32px] font-extrabold tracking-[-0.5px] text-white md:text-[38px]">
                {fact.value}
              </span>
              <span className="text-pretty text-[15px] leading-[1.6] text-white/80">
                {fact.label}
              </span>
              <span className="text-[13px] text-white/50">{fact.source}</span>
            </li>
          ))}
        </ul>
        <div className="w-full overflow-hidden rounded-300 lg:w-10/12">
          <div className="grid grid-cols-2 text-[14px] font-semibold md:text-[15px]">
            <span className="bg-white/10 px-250 py-175 text-white/60">
              써 본 99%
            </span>
            <span className="bg-rose-500 px-250 py-175 text-white">
              지휘하는 1%
            </span>
          </div>
          {BEFORE_AFTER.map((row) => (
            <div
              key={row.before}
              className="grid grid-cols-2 border-t border-white/10 text-[15px] leading-[1.55] md:text-[18px]"
            >
              <span className="text-pretty bg-white/5 px-250 py-250 text-white/60">
                {row.before}
              </span>
              <span className="text-pretty bg-white px-250 py-250 font-bold text-gray-900">
                {row.after}
              </span>
            </div>
          ))}
        </div>
        <p className="text-balance text-center text-[18px] font-semibold leading-[1.6] text-white md:text-[22px]">
          {PHILOSOPHY_LINE}
        </p>
      </div>
    </section>
  );
}

export function ChallengeGainsSection() {
  return (
    <section className="w-full bg-white px-300 py-1000 md:py-1500">
      <div className="mx-auto flex max-w-page flex-col items-center gap-600">
        <SectionHeading
          label="얻는 것"
          title={'6주가 끝나면\n셋 중 하나가 손에 남습니다'}
          description="무엇을 만들지는 1~2주차에 같이 정합니다. 그림은 견본입니다."
        />
        <ul className="grid w-full gap-250 md:grid-cols-3">
          {GAINS.map((gain) => (
            <li
              key={gain.title}
              className="flex flex-col gap-100 overflow-hidden rounded-300 border border-gray-200 pb-400"
            >
              <Image
                src={gain.image}
                alt={`${gain.title} 견본 화면`}
                width={1200}
                height={750}
                className="mb-150 h-auto w-full"
              />
              <span className="px-300 text-[19px] font-bold text-gray-900 md:text-[21px]">
                {gain.title}
              </span>
              <span className="text-pretty px-300 text-[15px] leading-[1.65] text-gray-600 md:text-[16px]">
                {gain.body}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function NotionFrame({
  path,
  children,
}: {
  path: string;
  children: ReactNode;
}) {
  return (
    <figure className="w-full overflow-hidden rounded-200 border border-gray-200 bg-white">
      <figcaption className="flex items-center justify-between gap-150 border-b border-gray-100 px-250 py-125">
        <span className="truncate text-[13px] text-gray-500">{path}</span>
        <span className="shrink-0 rounded-full bg-gray-900 px-100 py-25 text-[12px] font-semibold text-white">
          견본
        </span>
      </figcaption>
      <div className="p-300 md:p-400">{children}</div>
    </figure>
  );
}

function StudyStep({
  when,
  title,
  body,
  children,
}: {
  when: string;
  title: string;
  body: string;
  children: ReactNode;
}) {
  return (
    <li className="grid w-full gap-300 lg:grid-cols-[5fr_7fr] lg:items-center lg:gap-800">
      <div className="flex flex-col gap-125">
        <span className="text-[14px] font-bold text-rose-500 md:text-[15px]">
          {when}
        </span>
        <h3 className="text-balance text-[21px] font-bold leading-[1.35] text-gray-900 md:text-[26px]">
          {title}
        </h3>
        <p className="text-pretty text-[15px] leading-[1.7] text-gray-600 md:text-[16px]">
          {body}
        </p>
      </div>
      {children}
    </li>
  );
}

const TERMS = [
  [
    'CLAUDE.md',
    '일을 시작할 때 먼저 읽히는 우리 집 규칙. 부탁이라 가끔 잊는다.',
  ],
  ['훅', '정해 둔 순간에 무조건 도는 장치. 그래서 꼭 지킬 것은 여기에 건다.'],
  [
    '컨텍스트',
    '이번 요청에 같이 보내는 대화와 파일 전부. 길어지면 앞이 흐려진다.',
  ],
] as const;

export function ChallengeStudySection() {
  return (
    <section id="study" className="w-full bg-gray-50 px-300 py-1000 md:py-1500">
      <div className="mx-auto flex max-w-page flex-col items-center gap-800">
        <SectionHeading
          label="공부하는 방법"
          title={'내 노션 페이지 하나로\n6주를 보냅니다'}
          description="합격하면 나만 보는 학생 페이지를 드립니다. 자료, 과제, 피드백, 판정이 여기에 쌓입니다."
        />
        <ol className="flex w-full flex-col gap-800 md:gap-1000">
          <StudyStep
            when="이론"
            title="AI에게 정확히 시키는 말을 익힙니다"
            body="용어를 모르면 AI가 틀려도 알아채지 못합니다. 주차 페이지의 영상과 자료를 보고 내 말로 정리하면, 강사가 빠진 부분을 짚어 드립니다."
          >
            <NotionFrame path="학생A님의 6주 / 1주차 / 용어 정의">
              <dl className="flex flex-col gap-250">
                {TERMS.map(([term, text]) => (
                  <div key={term} className="flex flex-col gap-50">
                    <dt className="text-[15px] font-bold text-gray-900">
                      {term}
                    </dt>
                    <dd className="text-pretty text-[15px] leading-[1.65] text-gray-600">
                      {text}
                    </dd>
                  </div>
                ))}
              </dl>
            </NotionFrame>
          </StudyStep>

          <StudyStep
            when="실습"
            title="직접 해 보고, 그다음 시킵니다"
            body="과제는 따라 할 수 있게 순서대로 적혀 있습니다. 1·2주차는 화면에서 내 손으로 하고, 3주차부터는 같은 일을 에이전트에게 시킵니다."
          >
            <NotionFrame path="학생A님의 6주 / 2주차 / 이번 주 최종 제출">
              <ul className="flex flex-col gap-200 text-[15px] leading-[1.6]">
                {[
                  ['내 첫 페이지의 공개 주소', true],
                  ['배포가 끝난 화면 캡처', true],
                  ['방명록 한 줄이 저장된 화면 캡처', true],
                  ['GitHub에 [2주차] 프로젝트 소개와 회고', false],
                ].map(([text, done]) => (
                  <li key={String(text)} className="flex items-start gap-150">
                    <span
                      aria-hidden
                      className={
                        done
                          ? 'mt-25 flex size-250 shrink-0 items-center justify-center rounded-50 bg-gray-900 text-[12px] font-bold text-white'
                          : 'mt-25 size-250 shrink-0 rounded-50 border-2 border-gray-300'
                      }
                    >
                      {done ? '✓' : ''}
                    </span>
                    <span className={done ? 'text-gray-500' : 'text-gray-900'}>
                      {text}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-300 border-t border-gray-100 pt-200 text-[14px] text-gray-500">
                제출 기한 일요일 18:00
              </p>
            </NotionFrame>
          </StudyStep>

          <StudyStep
            when="라이브 세션과 판정"
            title="매주 어디까지 왔는지 보입니다"
            body="주말 Zoom 40분, 만든 것을 내 말로 설명하고 꼬리질문을 받습니다. 통과·보완·실패와 이유가 주차마다 쌓입니다."
          >
            <NotionFrame path="학생A님의 6주 / 예상 커리큘럼">
              <ul className="flex flex-col divide-y divide-gray-100">
                {(
                  [
                    [
                      '1주차',
                      '통과',
                      '훅이 도는 장면까지 확인했어요. 왜 훅인지 이유도 분명합니다.',
                    ],
                    [
                      '2주차',
                      '보완',
                      '데이터가 가는 길은 맞아요. 키를 숨기는 이유를 한 번 더 말해 보세요.',
                    ],
                    [
                      '3주차',
                      '통과',
                      '이번에 안 만들 것을 먼저 정한 점이 좋습니다.',
                    ],
                  ] as const
                ).map(([week, result, note]) => (
                  <li
                    key={week}
                    className="flex flex-col gap-75 py-200 first:pt-0 last:pb-0"
                  >
                    <span className="flex items-center gap-125 text-[15px] font-bold text-gray-900">
                      {week} <ResultChip result={result} />
                    </span>
                    <span className="text-pretty text-[15px] leading-[1.6] text-gray-600">
                      {note}
                    </span>
                  </li>
                ))}
              </ul>
            </NotionFrame>
          </StudyStep>

          <StudyStep
            when="모두의 Q&A"
            title="막히면 묻고, 남의 질문에서도 배웁니다"
            body="수강생이 함께 보는 질문 게시판입니다. 나만 모르는 것 같던 질문에 이미 답이 달려 있습니다."
          >
            <NotionFrame path="학생A님의 6주 / 모두의 Q&A">
              <ul className="flex flex-col gap-350">
                {QNA_SAMPLE.map((item) => (
                  <li key={item.q} className="flex flex-col gap-125">
                    <span className="text-[13px] font-semibold text-gray-500">
                      {item.who}
                    </span>
                    <p className="text-pretty text-[16px] font-bold leading-[1.5] text-gray-900">
                      {item.q}
                    </p>
                    <p className="text-pretty rounded-200 bg-gray-50 p-200 text-[15px] leading-[1.6] text-gray-700">
                      <b className="text-rose-600">강사</b> {item.a}
                    </p>
                  </li>
                ))}
              </ul>
            </NotionFrame>
          </StudyStep>
        </ol>
      </div>
    </section>
  );
}

function FeedbackCard({
  kind,
  where,
  mine,
  feedback,
  next,
}: {
  kind: string;
  where: string;
  mine: string;
  feedback: string;
  next: string;
}) {
  return (
    <li className="flex flex-col overflow-hidden rounded-300 bg-white">
      <div className="flex items-center justify-between gap-150 border-b border-gray-100 px-300 py-200">
        <span className="text-[17px] font-bold text-gray-900">{kind}</span>
        <span className="text-[13px] text-gray-500">{where}</span>
      </div>
      <div className="flex flex-1 flex-col gap-250 p-300 text-[15px] leading-[1.65] md:text-[16px]">
        <div className="flex flex-col gap-50">
          <span className="text-[13px] font-semibold text-gray-500">학생A</span>
          <p className="text-pretty text-gray-700">{mine}</p>
        </div>
        <div className="flex flex-col gap-50 rounded-200 bg-rose-50 p-250">
          <span className="text-[13px] font-bold text-rose-600">
            강사 피드백
          </span>
          <p className="text-pretty font-medium text-gray-900">{feedback}</p>
        </div>
        <div className="flex flex-col gap-50">
          <span className="text-[13px] font-semibold text-green-700">
            고친 뒤
          </span>
          <p className="text-pretty font-bold text-gray-900">{next}</p>
        </div>
      </div>
    </li>
  );
}

export function ChallengeFeedbackSection() {
  return (
    <section
      id="feedback"
      className="w-full bg-gray-900 px-300 py-1000 md:py-1500"
    >
      <div className="mx-auto flex max-w-page flex-col items-center gap-600">
        <SectionHeading
          invert
          label="피드백"
          title={'내가 쓴 것, 내가 만든 것을\n강사가 직접 보고 답합니다'}
          description="이론은 노션에, 실습은 GitHub에 남깁니다. 아래는 견본입니다."
        />
        <ul className="grid w-full gap-250 md:grid-cols-2 lg:w-10/12">
          <FeedbackCard
            kind="용어 피드백"
            where="노션"
            mine="훅: Claude에게 꼭 지키라고 알려 주는 규칙."
            feedback="그건 CLAUDE.md에 더 가까워요. 알려 주는 것과 저절로 도는 것의 차이가 빠졌습니다. 지난주에 건 훅은 누가 실행했나요?"
            next="훅: 정해 둔 순간에 내가 시키지 않아도 도는 장치."
          />
          <FeedbackCard
            kind="실습 피드백"
            where="GitHub Discussions"
            mine="[2주차] 방명록을 배포했습니다. 글이 잘 저장됩니다."
            feedback="저장까지 확인한 점 좋습니다. 그런데 지금은 누구나 남의 글을 지울 수 있어요. 어디서 막아야 할까요?"
            next="Supabase 권한 규칙을 켜고, 남의 글 삭제가 막히는 화면을 캡처했습니다."
          />
        </ul>
      </div>
    </section>
  );
}

export function ChallengeDiffSection() {
  return (
    <section className="w-full bg-white px-300 py-1000 md:py-1500">
      <div className="mx-auto flex max-w-page flex-col items-center gap-600">
        <SectionHeading
          label="다른 점"
          title={
            'AI, 인강, 1:1 과외와\n무엇이 다른가요?'
          }
        />
        <div className="w-full overflow-hidden rounded-300 border border-gray-200">
          <div className="grid grid-cols-3 bg-gray-50 text-[13px] font-semibold text-gray-500 md:grid-cols-[0.8fr_1.1fr_1.1fr_1.2fr_1.8fr] md:text-[15px]">
            <span className="hidden px-200 py-200 md:block" />
            <span className="px-150 py-200 md:px-200">AI에게 묻기</span>
            <span className="px-150 py-200 md:px-200">인강</span>
            <span className="px-150 py-200 md:px-200">1:1 과외</span>
            <span className="col-span-3 bg-rose-500 px-150 py-150 text-white md:col-span-1 md:px-200 md:py-200">
              6주 1:1 챌린지
            </span>
          </div>
          {DIFF_ROWS.map((row) => (
            <div
              key={row.label}
              className="grid grid-cols-3 border-t border-gray-200 text-[14px] leading-[1.5] md:grid-cols-[0.8fr_1.1fr_1.1fr_1.2fr_1.8fr] md:text-[16px]"
            >
              <span className="col-span-3 px-150 pt-200 text-[14px] font-bold text-gray-900 md:col-span-1 md:px-200 md:py-250 md:text-[16px]">
                {row.label}
              </span>
              <span className="text-pretty px-150 py-150 text-gray-500 md:px-200 md:py-250">
                {row.ai}
              </span>
              <span className="text-pretty px-150 py-150 text-gray-500 md:px-200 md:py-250">
                {row.video}
              </span>
              <span className="text-pretty px-150 py-150 text-gray-500 md:px-200 md:py-250">
                {row.tutor}
              </span>
              <span className="col-span-3 text-pretty bg-rose-50 px-150 py-200 font-bold text-gray-900 md:col-span-1 md:px-200 md:py-250">
                {row.ours}
              </span>
            </div>
          ))}
        </div>
        <p className="text-pretty text-[13px] leading-[1.6] text-gray-500 md:text-[14px]">
          {DIFF_NOTE}
        </p>
      </div>
    </section>
  );
}
