import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '바이브 코딩 입문자 코스: 업무 자동화·AI 에이전트 | ZERO ONE IT',
  description:
    '제로에서 시작한 사람이 만든 AI 클래스. 바이브 코딩, 업무 자동화, AI 에이전트를 처음인 사람 기준으로 순서대로 배웁니다.',
  alternates: { canonical: 'https://www.zeroone.it.kr/class' },
  robots: {
    index: true,
    follow: true,
    'max-image-preview': 'large',
    'max-snippet': -1,
    'max-video-preview': -1,
  },
  openGraph: {
    title: '바이브 코딩 입문자 코스: 업무 자동화·AI 에이전트 | ZERO ONE IT',
    description:
      '제로에서 시작한 사람이 만든 AI 클래스. 바이브 코딩, 업무 자동화, AI 에이전트를 처음인 사람 기준으로 순서대로 배웁니다.',
    url: 'https://www.zeroone.it.kr/class',
    images: [
      {
        url: 'https://www.zeroone.it.kr/images/og-image.png',
        width: 1200,
        height: 630,
        alt: '바이브 코딩 입문자 코스: 업무 자동화·AI 에이전트 | ZERO ONE IT',
      },
    ],
  },
  twitter: {
    title: '바이브 코딩 입문자 코스: 업무 자동화·AI 에이전트 | ZERO ONE IT',
    description:
      '제로에서 시작한 사람이 만든 AI 클래스. 바이브 코딩, 업무 자동화, AI 에이전트를 처음인 사람 기준으로 순서대로 배웁니다.',
  },
};

export default function ClassLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
