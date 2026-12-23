const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;

const WATCH_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'music.youtube.com',
]);

const idOrNull = (value: string | null | undefined) =>
  value && VIDEO_ID.test(value) ? value : null;

/**
 * 소식 원문 주소에서 유튜브 영상 id 를 뽑는다. 영상이 아니면 null.
 * 받는 형식: youtube.com/watch?v= · youtu.be/ · youtube.com/shorts/ · m.youtube.com
 * (시작 시각 t=·si= 같은 덧붙은 값은 무시한다. 다른 호스트와 11자가 아닌 id 는 영상으로 보지 않는다.)
 */
export function parseYoutubeVideoId(
  value: string | null | undefined,
): string | null {
  if (!value) return null;
  let url: URL;
  try {
    url = new URL(value.trim());
  } catch {
    return null;
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
  const host = url.hostname.toLowerCase();
  const segments = url.pathname.split('/').filter(Boolean);

  if (host === 'youtu.be') return idOrNull(segments[0]);
  if (!WATCH_HOSTS.has(host)) return null;
  if (segments[0] === 'watch') return idOrNull(url.searchParams.get('v'));
  if (segments[0] === 'shorts') return idOrNull(segments[1]);
  return null;
}

export const youtubeThumbnailUrl = (videoId: string) =>
  `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;

/** 개인정보 보호 도메인(nocookie)의 임베드 주소. 누른 뒤에만 쓴다. */
export const youtubeEmbedUrl = (videoId: string) =>
  `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1`;

export const youtubeWatchUrl = (videoId: string) =>
  `https://www.youtube.com/watch?v=${videoId}`;
