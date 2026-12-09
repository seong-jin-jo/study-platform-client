import type { Metadata } from 'next';
import ClassDetailPageClient from './page-client';

export const metadata: Metadata = {
  title: '클래스 상세 | ZERO-ONE',
  description:
    '제로에서 시작한 사람이 만든 제로원 AI 클래스. 무엇을 만들고 어떤 순서로 배우는지 한 화면에 정리했어요.',
};

export default function ClassDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return <ClassDetailPageClient params={params} />;
}
