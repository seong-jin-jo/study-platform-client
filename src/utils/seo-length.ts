// 빙 권고: 제목·설명이 너무 짧다. 글마다 값이 달라 짧을 때만 덧붙인다.
const TITLE_MIN = 30;
const TITLE_MAX = 60;
const DESCRIPTION_MIN = 70;
const DESCRIPTION_MAX = 160;

export const fitArticleTitle = (title: string) => {
  const base = `${title} | ZERO ONE IT`;
  if (base.length >= TITLE_MIN) return base;
  return `${title} | 바이브코딩 인사이트 | ZERO ONE IT`.slice(0, TITLE_MAX);
};

export const fitArticleDescription = (summary: string) => {
  const text = summary.trim();
  const full =
    text.length >= DESCRIPTION_MIN
      ? text
      : `${text}${/[.!?]$/.test(text) || !text ? '' : '.'} 제로원이 AI로 서비스를 만들고 운영하며 직접 겪은 일을 적은 글입니다. 클로드 코드와 바이브코딩으로 만드는 분께 권합니다.`.trim();
  return full.length > DESCRIPTION_MAX
    ? `${full.slice(0, DESCRIPTION_MAX - 1).trimEnd()}…`
    : full;
};
