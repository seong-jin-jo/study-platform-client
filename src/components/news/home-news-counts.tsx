import type { HomeNewsItem } from '@/types/news/home-news';

/** 도움됨·의견 수. 0 은 보이지 않는다. */
export function HomeNewsCounts({ item }: { item: HomeNewsItem }) {
  return (
    <>
      {item.helpfulCount > 0 && <span>도움됨 {item.helpfulCount}</span>}
      {item.commentCount > 0 && <span>의견 {item.commentCount}</span>}
    </>
  );
}
