import type { Metadata } from 'next';
import { JsonLd } from '@/components/common/seo/json-ld';
import HomeServerIntro from '@/components/home/home-server-intro';
import PublicRootHome from '@/components/home/pages/public-root-home';
import { getOrganizationSchema } from '@/utils/seo';

export const metadata: Metadata = {
  title: '클로드 코드 1:1 챌린지와 바이브코딩 공부방 | ZERO ONE IT',
  description:
    '개발자가 아닌 사람이 AI로 서비스를 만들다 막힌 자리를 함께 푸는 곳. 클로드 코드 1:1 챌린지에서 6주 동안 매주 결과물을 남기고, 막힌 지점은 커뮤니티에서 묻습니다.',
  alternates: { canonical: 'https://www.zeroone.it.kr' },
};

export default function HomeFeedPage() {
  return (
    <>
      <JsonLd data={getOrganizationSchema()} />
      <PublicRootHome guestIntro={<HomeServerIntro />} />
    </>
  );
}
