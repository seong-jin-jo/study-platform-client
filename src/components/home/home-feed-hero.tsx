import AdSlot from '@/components/common/ad-slot';
import HomeHeroBanner from '@/components/home/home-hero-banner';

export default function HomeFeedHero({
  searchQuery,
}: {
  searchQuery?: string;
}) {
  return (
    <>
      {/* 비회원 홈과 같은 이유로 본문 폭 안에 가둔다(기존 주석 참조).
          화면 끝까지 늘리면 원본이 과확대돼 사진이 검게 보인다.
          폭은 정의된 토큰 max-w-page 를 쓴다. 예전에 쓰던 max-w-14750 은
          --spacing-14750 이 없어 CSS 가 방출되지 않는 죽은 클래스였고,
          그걸 쓰면 래퍼가 아무것도 가두지 못한다(2026-08-19 dev 실측). */}
      <div className="mx-auto w-full max-w-page">
        <HomeHeroBanner />
      </div>
      {!searchQuery && (
        <div className="mx-auto w-full max-w-page px-175 pt-100 sm:px-200 lg:px-350">
          <AdSlot placement="home" />
        </div>
      )}
    </>
  );
}
