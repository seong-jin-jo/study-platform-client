// IndexNow(빙·네이버 등에 새 주소를 알리는 규약)의 대상 고르기와 요청 본문.
export const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow';
const SITE_HOST = 'www.zeroone.it.kr';
const KEY_FILE_PATTERN = /^([0-9a-f]{32})\.txt$/;
// 114 crontab 이 하루 1회 부른다(scripts/seo/indexnow-submit.mjs). 실행 시각이 밀려도 빠지지 않게 26시간을 본다.
export const INDEXNOW_WINDOW_MS = 26 * 60 * 60 * 1000;
const PUBLISHABLE_TYPES = new Set(['ARTICLE', 'POST', 'QUESTION', 'NEWS']);

export const findIndexNowKey = (fileNames: string[]): string | undefined => {
  for (const name of fileNames) {
    const match = name.match(KEY_FILE_PATTERN);
    if (match) return match[1];
  }
  return undefined;
};

export const selectRecentUrls = (
  resources: Array<{
    type: string;
    canonicalPath: string;
    updatedAt: string;
  }>,
  now: number,
): string[] =>
  resources
    .filter((resource) => {
      if (!PUBLISHABLE_TYPES.has(resource.type)) return false;
      const updatedAt = Date.parse(resource.updatedAt);
      return updatedAt >= now - INDEXNOW_WINDOW_MS;
    })
    .map((resource) => `https://${SITE_HOST}${resource.canonicalPath}`)
    .slice(0, 10_000);

export const buildIndexNowPayload = (key: string, urlList: string[]) => ({
  host: SITE_HOST,
  key,
  keyLocation: `https://${SITE_HOST}/${key}.txt`,
  urlList,
});

export const SITEMAP_INDEX_URL = `https://${SITE_HOST}/sitemap.xml`;

const XML_ENTITIES: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&apos;': "'",
};

const readTag = (xml: string, tag: string): string | undefined =>
  xml
    .match(new RegExp(`<${tag}>([^<]*)</${tag}>`))?.[1]
    ?.trim()
    .replace(/&(amp|lt|gt|quot|apos);/g, (entity) => XML_ENTITIES[entity]);

// 운영 사이트맵 색인을 따라가 최근에 바뀐 주소를 고른다. 종류는 하위 사이트맵 경로
// (/sitemaps/<type>/…)에서 읽는다. 우리 도메인이 아닌 주소는 읽지도 보내지도 않는다.
export const collectRecentSitemapUrls = async (
  fetchText: (url: string) => Promise<string>,
  now: number,
): Promise<string[]> => {
  const index = await fetchText(SITEMAP_INDEX_URL);
  const partitions = (index.match(/<sitemap>[\s\S]*?<\/sitemap>/g) ?? [])
    .map((block) => readTag(block, 'loc'))
    .filter((loc): loc is string => Boolean(loc))
    .map((loc) => new URL(loc))
    .filter((url) => url.host === SITE_HOST);
  // 색인이 비었거나 형식이 바뀌면 "보낼 것 없음"으로 조용히 끝내지 않는다.
  if (partitions.length === 0) {
    throw new Error('사이트맵 색인에서 하위 사이트맵을 찾지 못했다');
  }

  const resources = await Promise.all(
    partitions.map(async (partition) => {
      const type = partition.pathname.split('/')[2]?.toUpperCase() ?? '';
      if (!PUBLISHABLE_TYPES.has(type)) return [];
      const xml = await fetchText(partition.href);
      return (xml.match(/<url>[\s\S]*?<\/url>/g) ?? []).flatMap((block) => {
        const loc = readTag(block, 'loc');
        const updatedAt = readTag(block, 'lastmod');
        if (!loc || !updatedAt) return [];
        const url = new URL(loc);
        if (url.host !== SITE_HOST) return [];
        return [{ type, canonicalPath: url.pathname + url.search, updatedAt }];
      });
    }),
  );
  return selectRecentUrls(resources.flat(), now);
};
