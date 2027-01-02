import Image from 'next/image';
import type { ReactNode } from 'react';
import ShareButton from '@/components/common/share/share-button';
import { cn } from '@/components/common/ui/(shadcn)/lib/utils';
import { WeekArtifactMock } from './challenge-artifact-mocks';
import {
  BEFORE_AFTER_PHOTOS,
  CHALLENGE_APPLY_HREF,
  CHALLENGE_APPLY_LABEL,
  CHALLENGE_NAME,
  FIT_NO,
  FIT_YES,
  HERO_FACTS,
  HERO_GOAL,
  HERO_OUTCOMES,
  INSTRUCTOR,
  INSTRUCTOR_STORY,
  PAIN_ANSWER,
  PAIN_LINES,
  PRICE_NOTES,
  PRICE_STEPS,
  WEEKLY_ROUTINE,
  WEEKS,
} from './challenge-content';

export function SectionHeading({
  label,
  title,
  description,
  invert = false,
}: {
  label: string;
  title: string;
  description?: string;
  invert?: boolean;
}) {
  return (
    <div className="flex flex-col items-center gap-150 text-center">
      <span className="font-designer-13m font-semibold text-rose-500 md:text-[15px]">
        {label}
      </span>
      <h2
        className={cn(
          'whitespace-pre-line text-balance text-[24px] font-bold leading-[1.35] tracking-[-0.4px] md:text-[34px]',
          invert ? 'text-white' : 'text-gray-900',
        )}
      >
        {title}
      </h2>
      {description && (
        <p
          className={cn(
            'text-pretty text-[15px] leading-[1.65] md:text-[17px]',
            invert ? 'text-white/70' : 'text-gray-600',
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}

export function ApplyLink({
  className,
  children = CHALLENGE_APPLY_LABEL,
}: {
  className?: string;
  children?: ReactNode;
}) {
  return (
    <a
      href={CHALLENGE_APPLY_HREF}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        'inline-flex items-center justify-center rounded-150 bg-rose-500 px-500 py-200 text-[16px] font-bold text-white transition-colors hover:bg-rose-600 focus-visible:outline-2 focus-visible:outline-rose-500 md:text-[17px]',
        className,
      )}
    >
      {children}
    </a>
  );
}

/* 1. 훅: 6주 뒤 남는 것 */
/** 6주 전후 사진: 당근·숨고·크몽 대표 이미지와 같은 사진을 쓴다 */
function BeforeAfterPhotos() {
  return (
    <figure className="flex w-full flex-col gap-100 md:w-10/12 lg:w-3/4">
      <div className="grid grid-cols-2 overflow-hidden rounded-300">
        {BEFORE_AFTER_PHOTOS.map((photo) => (
          <div key={photo.when} className="flex flex-col">
            <div className="relative aspect-[5/4] w-full">
              <Image
                src={photo.image}
                alt={photo.text}
                fill
                priority
                sizes="(min-width: 768px) 450px, 50vw"
                className="object-cover"
              />
            </div>
            <div
              className={`flex flex-1 flex-col gap-25 px-175 py-200 text-left md:px-300 md:py-250 ${photo.tone}`}
            >
              <span className="text-[13px] font-semibold opacity-80 md:text-[15px]">
                {photo.when}
              </span>
              <span className="text-balance text-[16px] font-bold leading-[1.4] md:text-[22px]">
                {photo.text}
              </span>
            </div>
          </div>
        ))}
      </div>
      <figcaption className="text-right text-[12px] text-white/50">
        사진은 AI로 만든 연출 이미지
      </figcaption>
    </figure>
  );
}

export function ChallengeHeroSection() {
  return (
    <section className="w-full bg-gray-900 px-300 pb-1000 pt-1000 text-white md:pb-1500 md:pt-1250">
      <div className="mx-auto flex max-w-page flex-col items-center gap-500 text-center">
        <span className="rounded-full border border-white/30 px-200 py-75 font-designer-13m font-medium text-white/90 md:text-[14px]">
          {CHALLENGE_NAME}
        </span>
        <div className="flex flex-col items-center gap-250">
          <h1 className="text-balance text-[32px] font-extrabold leading-[1.25] tracking-[-0.8px] md:text-[52px]">
            써 본 사람에서,
            <br />
            AI 활용 상위 1%로
          </h1>
          <p className="text-pretty text-[16px] leading-[1.65] text-white/75 md:text-[20px]">
            6주 동안 매주 결과물을 하나씩 남기고, 매주 1:1로 설명을
            확인받습니다.
          </p>
          <p className="mx-auto max-w-[720px] text-pretty text-[15px] leading-[1.7] text-white/75 md:text-[17px]">
            {HERO_GOAL}
          </p>
        </div>

        <BeforeAfterPhotos />

        <div className="flex w-full flex-col gap-150 md:w-10/12 lg:w-3/4">
          <span className="text-[13px] font-semibold text-white/60 md:text-[14px]">
            6주 뒤 손에 남는 것
          </span>
          <ul className="flex flex-wrap justify-center gap-100">
            {HERO_OUTCOMES.map((outcome) => (
              <li
                key={outcome}
                className="rounded-100 bg-white/10 px-200 py-100 text-[14px] font-semibold text-white md:text-[16px]"
              >
                {outcome}
              </li>
            ))}
          </ul>
        </div>

        <dl className="grid w-full grid-cols-2 overflow-hidden rounded-200 border border-white/15 md:w-10/12 md:grid-cols-4 lg:w-3/4">
          {HERO_FACTS.map((fact) => (
            <div
              key={fact.label}
              className="flex flex-col gap-50 border-white/10 px-200 py-250 odd:border-r md:border-r md:last:border-r-0"
            >
              <dt className="text-[12px] font-medium text-white/55 md:text-[13px]">
                {fact.label}
              </dt>
              <dd className="text-[16px] font-bold text-white md:text-[18px]">
                {fact.value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="flex flex-col items-center gap-150">
          <ApplyLink />
          <span className="text-[13px] text-white/60">
            지원은 무료입니다. 합격한 분만 결제하고, 시작하고 7일 안에는 전액
            환불합니다.
          </span>
          <ShareButton
            surface="class_detail"
            path="/class/claude-code-challenge"
            title="Claude Code 6주 1:1 챌린지"
            className="text-white/75 hover:text-white"
          />
        </div>
      </div>
    </section>
  );
}

/* 2. 누구를 위한가: 거르기 */
export function ChallengeFitSection() {
  return (
    <section className="w-full bg-white px-300 py-1000 md:py-1500">
      <div className="mx-auto flex max-w-page flex-col items-center gap-600">
        <SectionHeading
          label="먼저 확인하세요"
          title={'이런 분께 맞고,\n이런 분께는 안 맞습니다'}
        />
        <div className="grid w-full gap-300 md:grid-cols-2 lg:w-10/12">
          <div className="flex flex-col gap-200 rounded-300 border-2 border-gray-900 p-500">
            <h3 className="text-[18px] font-bold text-gray-900 md:text-[20px]">
              맞는 분
            </h3>
            <ul className="flex flex-col gap-150">
              {FIT_YES.map((line) => (
                <li
                  key={line}
                  className="flex gap-150 text-[15px] leading-[1.6] text-gray-800 md:text-[16px]"
                >
                  <span className="shrink-0 font-bold text-green-600">○</span>
                  <span className="text-pretty">{line}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col gap-200 rounded-300 bg-gray-50 p-500">
            <h3 className="text-[18px] font-bold text-gray-500 md:text-[20px]">
              안 맞는 분
            </h3>
            <ul className="flex flex-col gap-150">
              {FIT_NO.map((line) => (
                <li
                  key={line}
                  className="flex gap-150 text-[15px] leading-[1.6] text-gray-600 md:text-[16px]"
                >
                  <span className="shrink-0 font-bold text-red-500">×</span>
                  <span className="text-pretty">{line}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

/* 3. 공감 → 답 */
export function ChallengePainSection() {
  return (
    <section className="w-full bg-gray-50 px-300 py-1000 md:py-1500">
      <div className="mx-auto flex max-w-page flex-col items-center gap-500 text-center">
        <ul className="flex flex-col gap-150">
          {PAIN_LINES.map((line) => (
            <li
              key={line}
              className="text-balance text-[19px] font-semibold leading-[1.5] text-gray-500 md:text-[24px]"
            >
              {line}
            </li>
          ))}
        </ul>
        <p className="text-balance text-[22px] font-bold leading-[1.45] text-gray-900 md:w-10/12 md:text-[30px] lg:w-3/4">
          {PAIN_ANSWER}
        </p>
      </div>
    </section>
  );
}

/* 4. 6주 흐름: 주차별 할 것·결과물 견본 */
export function ChallengeWeeksSection() {
  return (
    <section id="weeks" className="w-full bg-white px-300 py-1000 md:py-1500">
      <div className="mx-auto flex max-w-page flex-col items-center gap-600">
        <SectionHeading
          label="6주 흐름"
          title={'매주 결과물 하나,\n노하우 하나'}
          description="기능 사용법은 바뀝니다. 그래서 매주 AI를 잘 쓰는 사람의 노하우를 함께 전합니다. 아래 그림은 가상의 서비스로 그린 견본입니다."
        />

        <ol className="flex w-full flex-col gap-400 md:gap-500">
          {WEEKS.map((week) => (
            <li
              key={week.week}
              className="flex w-full flex-col gap-300 rounded-300 border border-gray-200 bg-gray-50 p-300 md:p-500"
            >
              <div className="flex flex-col gap-200 lg:flex-row lg:items-start lg:gap-500">
                <div className="flex flex-col gap-150 lg:w-5/12">
                  <div className="flex flex-wrap items-center gap-100">
                    <span className="rounded-100 bg-gray-900 px-150 py-50 text-[13px] font-bold text-white">
                      {week.week}주차
                    </span>
                    {week.badge && (
                      <span className="rounded-100 bg-rose-50 px-150 py-50 text-[13px] font-bold text-rose-600">
                        {week.badge}
                      </span>
                    )}
                  </div>
                  <h3 className="text-balance text-[21px] font-bold leading-[1.35] text-gray-900 md:text-[26px]">
                    {week.title}
                  </h3>
                  <p className="text-pretty text-[15px] leading-[1.65] text-gray-700 md:text-[16px]">
                    {week.todo}
                  </p>
                  <div className="flex flex-col gap-50 rounded-200 bg-gray-900 p-250">
                    <span className="text-[13px] font-semibold text-rose-400">
                      이번 주 전하는 메시지
                    </span>
                    <span className="text-balance text-[18px] font-bold leading-[1.4] text-white md:text-[20px]">
                      {week.message}
                    </span>
                    <span className="text-pretty text-[14px] leading-[1.6] text-white/70">
                      {week.messageNote}
                    </span>
                  </div>
                </div>
                <dl className="flex flex-col gap-150 text-[14px] leading-[1.6] lg:w-7/12 lg:pt-500">
                  <div className="flex flex-col gap-25 md:flex-row md:gap-200">
                    <dt className="shrink-0 font-semibold text-gray-500 md:w-1250">
                      남는 결과물
                    </dt>
                    <dd className="font-bold text-gray-900">{week.artifact}</dd>
                  </div>
                  <div className="flex flex-col gap-25 md:flex-row md:gap-200">
                    <dt className="shrink-0 font-semibold text-gray-500 md:w-1250">
                      공부할 용어
                    </dt>
                    <dd className="text-gray-700">{week.terms}</dd>
                  </div>
                  <div className="flex flex-col gap-25 md:flex-row md:gap-200">
                    <dt className="shrink-0 font-semibold text-gray-500 md:w-1250">
                      꼬리 질문
                    </dt>
                    <dd className="text-gray-700">“{week.question}”</dd>
                  </div>
                </dl>
              </div>
              <WeekArtifactMock week={week.week} />
            </li>
          ))}
        </ol>

        <div className="grid w-full gap-200 md:grid-cols-2 lg:grid-cols-4">
          {WEEKLY_ROUTINE.map((item) => (
            <div
              key={item.title}
              className="flex flex-col gap-75 rounded-200 border border-gray-200 p-300"
            >
              <span className="text-[16px] font-bold text-gray-900">
                {item.title}
              </span>
              <span className="text-pretty text-[14px] leading-[1.6] text-gray-600">
                {item.body}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* 6. 수료증: 도장 없음, 강사 서명 + QR + 발급 번호 */
function FakeQr() {
  // 검증 페이지 QR 자리 견본(스캔되지 않는 장식 패턴).
  const cells =
    '1110111010101110010110101011100101101110100111011101010110111011';
  return (
    <div
      aria-hidden
      className="grid size-1000 shrink-0 grid-cols-8 gap-0 border-4 border-white bg-white outline outline-1 outline-gray-200"
    >
      {cells.split('').map((cell, index) => (
        <span
          key={`qr-${String(index)}`}
          className={cell === '1' ? 'bg-gray-900' : 'bg-white'}
        />
      ))}
    </div>
  );
}

export function ChallengeCertificateSection() {
  return (
    <section className="w-full bg-white px-300 py-1000 md:py-1500">
      <div className="mx-auto flex max-w-page flex-col items-center gap-600">
        <SectionHeading
          label="수료증"
          title={'6주를 마치면\n수료증을 받습니다'}
          description="모두 같은 양식이고, 기록이 좋으면 “우수 수료”로 표기합니다. 점수와 주차 기록은 수료증의 QR을 찍으면 나오는 페이지에서 볼 수 있습니다."
        />
        <figure className="relative flex w-full flex-col gap-400 rounded-200 border border-gray-300 bg-white p-500 md:w-9/12 md:p-800 lg:w-7/12">
          <span className="absolute right-300 top-300 rounded-full bg-gray-900 px-100 py-25 text-[12px] font-semibold text-white">
            견본
          </span>
          <div className="flex flex-col items-center gap-100 border-b border-gray-200 pb-400 pt-300 text-center md:pt-0">
            <span className="text-[12px] font-semibold tracking-[3px] text-gray-500">
              CERTIFICATE OF COMPLETION
            </span>
            <span className="text-[28px] font-extrabold tracking-[-0.5px] text-gray-900 md:text-[34px]">
              수료증
            </span>
            <span className="text-[14px] text-gray-600 md:text-[15px]">
              {CHALLENGE_NAME}
            </span>
          </div>
          <div className="flex flex-col items-center gap-150 text-center">
            <span className="text-[24px] font-bold text-gray-900 md:text-[28px]">
              학생A
            </span>
            <span className="rounded-full bg-rose-50 px-200 py-50 text-[13px] font-bold text-rose-600">
              우수 수료
            </span>
            <p className="text-pretty text-[14px] leading-[1.65] text-gray-600 md:text-[15px]">
              위 사람은 6주 동안 매주 결과물을 만들고, 용어 꼬리질문과 결과물
              설명을 거쳐 과정을 마쳤기에 이 증서를 드립니다.
            </p>
          </div>
          <div className="flex items-end justify-between gap-300 border-t border-gray-200 pt-400">
            <div className="flex flex-col gap-50">
              <span className="text-[12px] text-gray-500">강사</span>
              <span className="font-serif text-[26px] italic text-gray-900">
                {INSTRUCTOR.name}
              </span>
              <span className="font-mono text-[12px] text-gray-500">
                발급 번호 ZO-CC6-0000
              </span>
            </div>
            <div className="flex flex-col items-center gap-50">
              <FakeQr />
              <span className="text-[12px] text-gray-500">검증 페이지</span>
            </div>
          </div>
        </figure>
      </div>
    </section>
  );
}

/* 7. 강사 */
export function ChallengeInstructorSection() {
  return (
    <section className="w-full bg-gray-50 px-300 py-1000 md:py-1500">
      <div className="mx-auto flex max-w-page flex-col items-center gap-600">
        <SectionHeading
          label="누가 봐 주나요"
          title={'직접 서비스를 운영하는\n개발자가 매주 봅니다'}
        />
        <div className="flex w-full flex-col gap-400 rounded-300 border border-gray-200 bg-white p-400 md:p-600 lg:w-10/12">
          <div className="flex flex-col gap-50">
            <span className="text-[24px] font-bold text-gray-900">
              {INSTRUCTOR.name}
            </span>
            <span className="text-[14px] text-gray-500">{INSTRUCTOR.role}</span>
          </div>
          <p className="text-pretty text-[15px] leading-[1.75] text-gray-700 md:text-[16px]">
            {INSTRUCTOR_STORY}
          </p>
          <dl className="grid grid-cols-1 gap-150 md:grid-cols-2">
            {INSTRUCTOR.facts.map((fact) => (
              <div
                key={fact.label}
                className="flex flex-row-reverse items-baseline justify-end gap-150 rounded-200 bg-gray-50 p-200 md:flex-col-reverse md:items-start md:gap-50"
              >
                <dt className="text-pretty text-[12px] leading-[1.45] text-gray-600 md:text-[14px]">
                  {fact.label}
                </dt>
                <dd className="text-[24px] font-extrabold text-gray-900 md:text-[32px]">
                  {fact.value}
                </dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-col gap-150">
            <span className="text-[14px] font-semibold text-gray-700">
              직접 운영 중인 서비스
            </span>
            <ul className="flex flex-wrap gap-100">
              {INSTRUCTOR.services.map((service) => (
                <li
                  key={service}
                  className="rounded-100 border border-gray-200 px-150 py-75 text-[13px] font-semibold text-gray-800 md:text-[14px]"
                >
                  {service}
                </li>
              ))}
            </ul>
          </div>
          <a
            href={INSTRUCTOR.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block w-fit py-150 text-[14px] font-semibold text-gray-700 underline underline-offset-4 hover:text-rose-600"
          >
            GitHub ·{' '}
            <span className="whitespace-nowrap">github.com/seong-jin-jo</span>
          </a>
        </div>
      </div>
    </section>
  );
}

/* 8. 가격·합격 구조 */
export function ChallengePriceSection() {
  return (
    <section id="price" className="w-full bg-white px-300 py-1000 md:py-1500">
      <div className="mx-auto flex max-w-page flex-col items-center gap-600">
        <SectionHeading
          label="수강료와 합격 구조"
          title={'지원은 무료,\n합격한 분만 결제합니다'}
        />
        <div className="flex w-full flex-col gap-400 rounded-300 border-2 border-gray-900 p-400 md:p-600 lg:w-10/12">
          <div className="flex flex-col items-center gap-100 text-center">
            <span className="text-[14px] font-semibold text-gray-500">
              6주 전체
            </span>
            <span className="text-[44px] font-extrabold tracking-[-1px] text-gray-900 md:text-[56px]">
              25만원
            </span>
            <span className="text-[15px] text-gray-600 md:text-[16px]">
              한 주 4만원대
            </span>
          </div>
          <div className="flex flex-col items-center gap-75 rounded-200 bg-rose-50 p-300 text-center">
            <span className="text-balance text-[20px] font-bold text-gray-900 md:text-[24px]">
              시작하고 7일 안에는 전액 환불
            </span>
            <span className="text-pretty text-[15px] leading-[1.6] text-gray-700 md:text-[16px]">
              1주차를 직접 해 보고, 맞지 않으면 말씀만 주세요.
            </span>
          </div>
          <ol className="grid gap-150 md:grid-cols-4">
            {PRICE_STEPS.map((step) => (
              <li
                key={step.step}
                className="flex flex-col gap-50 rounded-200 bg-gray-50 p-250"
              >
                <span className="font-mono text-[12px] font-bold text-rose-500">
                  {step.step}
                </span>
                <span className="text-[16px] font-bold text-gray-900">
                  {step.title}
                </span>
                <span className="text-[14px] text-gray-600">{step.body}</span>
              </li>
            ))}
          </ol>
          <ul className="flex flex-col gap-75 border-t border-gray-100 pt-300">
            {PRICE_NOTES.map((note) => (
              <li
                key={note}
                className="text-pretty text-[14px] leading-[1.6] text-gray-600 md:text-[15px]"
              >
                · {note}
              </li>
            ))}
          </ul>
          <ApplyLink className="w-full md:w-auto md:self-center" />
        </div>
      </div>
    </section>
  );
}

/* 10. 마지막 결정 */
export function ChallengeFinalCtaSection() {
  return (
    <section className="w-full bg-gray-900 px-300 py-1000 md:py-1500">
      <div className="mx-auto flex max-w-page flex-col items-center gap-400 text-center">
        <h2 className="text-balance text-[26px] font-bold leading-[1.35] text-white md:text-[38px]">
          AI를 써 본 99%로 남을지,
          <br />
          지휘하고 책임지는 1%가 될지
        </h2>
        <p className="text-pretty text-[15px] leading-[1.6] text-white/70 md:text-[17px]">
          지원서는 7분이면 씁니다. 아무나 받지 않고, 끝까지 갈 분만 모십니다.
        </p>
        <ApplyLink />
      </div>
    </section>
  );
}
