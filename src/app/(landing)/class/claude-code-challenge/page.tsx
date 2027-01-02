import type { Metadata } from 'next';
import {
  ChallengeDiffSection,
  ChallengeFeedbackSection,
  ChallengeGainsSection,
  ChallengePhilosophySection,
  ChallengeStudySection,
} from '@/components/class/challenge/challenge-study-sections';
import { ChallengeFaqSection } from '@/components/class/challenge/challenge-faq-section';
import { ChallengeJsonLd } from '@/components/class/challenge/challenge-json-ld';
import {
  ChallengeCertificateSection,
  ChallengeFinalCtaSection,
  ChallengeFitSection,
  ChallengeHeroSection,
  ChallengeInstructorSection,
  ChallengePainSection,
  ChallengePriceSection,
  ChallengeWeeksSection,
} from '@/components/class/challenge/challenge-sections';
import { ChallengeStickyCta } from '@/components/class/challenge/challenge-sticky-cta';

const TITLE = '클로드 코드(Claude Code) 6주 1:1 챌린지 | ZERO ONE IT';
const DESCRIPTION =
  '내 분야에서 AI 활용 상위 1%로. 6주 동안 매주 결과물과 노하우를 하나씩 쌓고 1:1로 확인받습니다. 25만원, 합격한 분만 결제하고 7일 안 전액 환불.';
const URL = 'https://www.zeroone.it.kr/class/claude-code-challenge';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: URL,
    images: [
      {
        url: 'https://www.zeroone.it.kr/images/og-image.png',
        width: 1200,
        height: 630,
        alt: TITLE,
      },
    ],
  },
  twitter: {
    title: TITLE,
    description: DESCRIPTION,
  },
};

export default function ClaudeCodeChallengePage() {
  return (
    <div className="w-full break-keep pb-2500">
      <ChallengeJsonLd url={URL} />
      <ChallengeHeroSection />
      <ChallengeFitSection />
      <ChallengePainSection />
      <ChallengePhilosophySection />
      <ChallengeGainsSection />
      <ChallengeDiffSection />
      <ChallengeFeedbackSection />
      <ChallengeWeeksSection />
      <ChallengeStudySection />
      <ChallengeCertificateSection />
      <ChallengeInstructorSection />
      <ChallengePriceSection />
      <ChallengeFaqSection />
      <ChallengeFinalCtaSection />
      <ChallengeStickyCta />
    </div>
  );
}
