import type { Metadata } from 'next';
import LandingContent from '@/components/landing/landing-content';

export const metadata: Metadata = {
  title: '비개발자를 위한 노베이스 바이브코딩 입문 | ZERO ONE IT',
  description:
    'AI로 만들다 멈췄다면, 그 자리를 묻는 공부방이 있어요. 개발 안 해본 사람 기준으로 쓴 바이브코딩 입문 글과 클로드 코드 1:1 챌린지를 함께 안내합니다.',
  keywords: [
    '바이브코딩',
    '노베이스 코딩',
    'AI 개발',
    '비개발자',
    '클로드 코드',
    '입문 강의',
    'IT 커뮤니티',
  ],
  alternates: { canonical: 'https://www.zeroone.it.kr/home' },
  robots: {
    index: true,
    follow: true,
    'max-image-preview': 'large',
    'max-snippet': -1,
    'max-video-preview': -1,
  },
  openGraph: {
    type: 'website',
    url: 'https://www.zeroone.it.kr/home',
    title: 'ZERO ONE IT | Built by people who started at zero.',
    description:
      'AI로 만들다 멈췄다면, 그 자리를 묻는 공부방이 있어요. 개발 안 해본 사람 기준으로 쓴 입문 글도 함께.',
    siteName: 'ZERO ONE IT',
    images: [
      {
        url: 'https://www.zeroone.it.kr/images/og-image.png',
        width: 1200,
        height: 630,
        alt: 'ZERO ONE IT',
      },
    ],
  },
};

export default async function Landing() {
  return <LandingContent />;
}
