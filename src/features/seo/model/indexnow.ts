// IndexNow(빙·네이버 등에 새 주소를 알리는 규약)의 대상 고르기와 요청 본문.
export const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow';
const SITE_HOST = 'www.zeroone.it.kr';
const KEY_FILE_PATTERN = /^([0-9a-f]{32})\.txt$/;
// 하루 1회 도는 예약 작업이라, 실행 시각이 밀려도 빠지지 않게 26시간을 본다.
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
