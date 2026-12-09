import type { Metadata } from 'next';
import ClassDetailPageClient from './page-client';

export const metadata: Metadata = {
  title: '클래스 상세 | ZERO-ONE',
  description:
    '터미널을 처음 여는 날부터 Claude와 대화하며 내 웹사이트를 만들어 가는 바이브 코딩 입문 코스입니다.',
};

export default function ClassDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return <ClassDetailPageClient params={params} />;
}
