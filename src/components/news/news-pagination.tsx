import Link from 'next/link';
import {
  getVisibleMiddlePages,
  pageButtonVariants,
} from '@/components/common/ui/pagination';

export const newsListPath = (page: number) =>
  page <= 1 ? '/news' : `/news?page=${page}`;

/** 공용 Pagination 은 버튼이라 수집기가 다음 쪽을 못 따라간다. 여기는 실제 링크로 낸다. */
export function NewsPagination({
  page,
  totalPages,
}: {
  page: number;
  totalPages: number;
}) {
  if (totalPages <= 1) return null;
  const pages = [1, ...getVisibleMiddlePages({ totalPages, page }), totalPages];

  return (
    <nav
      aria-label="페이지 이동"
      className="flex items-center justify-center gap-50 pt-300"
    >
      {pages.map((value) => (
        <Link
          key={value}
          href={newsListPath(value)}
          aria-current={value === page ? 'page' : undefined}
          aria-label={`${value}페이지`}
          className={pageButtonVariants({
            color: value === page ? 'active' : 'default',
          })}
        >
          {value}
        </Link>
      ))}
    </nav>
  );
}
