import type { SiteContext } from './prompt';

const TTL_MS = 10 * 60 * 1000;
const FETCH_TIMEOUT_MS = 4_000;

interface CourseItem {
  title?: string;
  slug?: string;
  headline?: string;
  status?: string;
}

interface NewsItem {
  newsId?: number;
  title?: string;
}

const apiBase = (): string | undefined =>
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, '');

const getJson = async (path: string): Promise<unknown> => {
  const base = apiBase();
  if (!base) throw new Error('NEXT_PUBLIC_API_BASE_URL missing');
  const response = await fetch(`${base}${path}`, {
    cache: 'no-store',
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`status ${response.status}`);
  return response.json();
};

const fetchCourses = async (): Promise<SiteContext['courses']> => {
  const body = (await getJson('/api/v5/courses')) as {
    content?: { content?: CourseItem[] };
  };
  return (body.content?.content ?? [])
    .filter((c) => c.status === 'OPEN' || c.status === 'COMING_SOON')
    .filter((c) => c.title && c.slug)
    .slice(0, 8)
    .map((c) => ({
      title: c.title as string,
      slug: c.slug as string,
      headline: c.headline ?? '',
    }));
};

const fetchNews = async (): Promise<SiteContext['news']> => {
  const body = (await getJson('/api/v1/news?page=0&size=5')) as {
    content?: { items?: NewsItem[] };
  };
  return (body.content?.items ?? [])
    .filter((n) => typeof n.newsId === 'number' && n.title)
    .slice(0, 5)
    .map((n) => ({ id: n.newsId as number, title: n.title as string }));
};

let cached: { at: number; value: SiteContext } | undefined;
let inflight: Promise<SiteContext> | undefined;

/** 클래스 목록과 최근 소식 제목. 10분 캐시. 한쪽이 실패해도 나머지는 쓴다. */
export const getSiteContext = async (
  now: number = Date.now(),
): Promise<SiteContext> => {
  if (cached && now - cached.at < TTL_MS) return cached.value;
  if (inflight) return inflight;

  inflight = (async () => {
    const [courses, news] = await Promise.allSettled([
      fetchCourses(),
      fetchNews(),
    ]);
    const value: SiteContext = {
      courses: courses.status === 'fulfilled' ? courses.value : [],
      news: news.status === 'fulfilled' ? news.value : [],
    };
    // 둘 다 실패한 결과는 오래 들고 있지 않는다.
    const failedBoth = value.courses.length === 0 && value.news.length === 0;
    cached = { at: failedBoth ? now - TTL_MS + 30_000 : now, value };
    return value;
  })().finally(() => {
    inflight = undefined;
  });

  return inflight;
};

export const resetSiteContextCacheForTest = (): void => {
  cached = undefined;
  inflight = undefined;
};
