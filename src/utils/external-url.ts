/** http(s) 절대 주소만 통과시킨다. 그 밖의 스킴과 깨진 값은 undefined. */
export function safeExternalUrl(value: string | null | undefined) {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:'
      ? url.toString()
      : undefined;
  } catch {
    return undefined;
  }
}
