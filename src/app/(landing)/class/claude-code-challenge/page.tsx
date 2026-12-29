import type { Metadata } from 'next';
import { ChallengeFaqSection } from '@/components/class/challenge/challenge-faq-section';
import { ChallengeJsonLd } from '@/components/class/challenge/challenge-json-ld';
import {
  ChallengeCertificateSection,
  ChallengeEvalSection,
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
  '만들기만 한 나에서, 설명할 수 있는 나로. 6주 동안 매주 실무 산출물을 남기고 1:1로 설명을 확인받습니다. 20만원, 1주차 합격 뒤 결제.';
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
      <ChallengeWeeksSection />
      <ChallengeEvalSection />
      <ChallengeCertificateSection />
      <ChallengeInstructorSection />
      <ChallengePriceSection />
      <ChallengeFaqSection />
      <ChallengeFinalCtaSection />
      <ChallengeStickyCta />
    </div>
  );
}
