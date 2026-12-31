import Link from 'next/link';
import { buildCommunityListHref } from '@/features/community/model/community-route';

/** 질문 자리로 분리된 글. 질문 번호도 질문 목록 화면도 없어 커뮤니티로 잇는다. */
export default function CommunityQnaSeparatedMessage() {
  return (
    <>
      <p className="font-designer-20b text-text-strong">
        이 글은 여기서 볼 수 없어요
      </p>
      <p className="mt-100 font-designer-14r text-text-subtle">
        묻고 답하는 글은 따로 관리돼요. 커뮤니티에서 다른 글을 둘러보세요.
      </p>
      <Link
        href={buildCommunityListHref()}
        data-testid="community-home-link"
        className="mt-200 inline-flex min-h-550 items-center rounded-150 bg-fill-brand-default-default px-225 font-designer-14b text-text-inverse"
      >
        커뮤니티로 가기
      </Link>
    </>
  );
}
