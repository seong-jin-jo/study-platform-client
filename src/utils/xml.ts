// XML 1.0 이 허용하지 않는 제어문자가 하나라도 섞이면 문서 전체가 깨진다.
// 사이트맵은 수십 MB 문자열을 다루므로 글자 배열로 펼치지 않고 정규식 한 번으로 지운다.
const XML_CONTROL_CHARACTERS = /[^\P{Cc}\t\n\r\u007f-\u009f]/gu;

export const escapeXml = (value: string) =>
  value
    .replace(XML_CONTROL_CHARACTERS, '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
