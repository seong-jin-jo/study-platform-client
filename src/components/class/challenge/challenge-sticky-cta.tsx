import { CHALLENGE_NAME } from './challenge-content';
import { ApplyLink } from './challenge-sections';

export function ChallengeStickyCta() {
  return (
    <div
      data-bottom-cta="class"
      className="mobile-tabbar-safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-gray-200 bg-white/95 px-300 py-200 backdrop-blur"
    >
      <div className="mx-auto flex max-w-page items-center justify-between gap-300">
        <p className="hidden text-[15px] font-semibold text-gray-800 md:block md:text-[18px]">
          {CHALLENGE_NAME} · 20만원, 1주차 합격 뒤 결제
        </p>
        <ApplyLink className="w-full shrink-0 rounded-100 py-150 md:w-auto" />
      </div>
    </div>
  );
}
