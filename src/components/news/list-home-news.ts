import type { HomeNewsContent, HomeNewsItem } from '@/types/news/home-news';

/** 서버는 소식을 묶음으로 주지만 화면은 한 건씩 쓴다. 겹치는 것을 빼고 최신순으로 편다. */
export function listHomeNews(content?: HomeNewsContent): HomeNewsItem[] {
  if (!content) return [];
  const byId = new Map<number, HomeNewsItem>();
  for (const item of [
    ...content.bundles.flatMap((bundle) => bundle.items),
    ...content.more.items,
  ]) {
    byId.set(item.newsId, item);
  }
  return [...byId.values()].sort(
    (a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt),
  );
}
