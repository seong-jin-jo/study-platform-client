import Link from 'next/link';
import type { ReactNode } from 'react';
import { isAllowedLink } from '../model/link-policy';

// 답 안의 사이트 상대경로(/class/...)와 http 주소를 눌러서 갈 수 있게 한다.
const LINK_PATTERN =
  /(https?:\/\/[A-Za-z0-9\-._~:/?#[\]@!$&'*+,;=%]+|(?<![\w/])\/[a-z0-9][a-z0-9\-_/]*)/gi;
const TRAILING_PUNCTUATION = /[.,!?)]+$/;

// 글 모양은 그대로 두고 누르는 면만 44px 로 키운다(위아래 패딩을 음수 여백으로 상쇄).
const linkClass =
  'inline-block min-w-550 -my-150 py-150 font-designer-14b text-text-brand underline underline-offset-2 break-all';

export function linkifyReply(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let key = 0;

  for (const match of text.matchAll(LINK_PATTERN)) {
    const raw = match[0];
    const start = match.index ?? 0;
    const trimmed = raw.replace(TRAILING_PUNCTUATION, '');
    if (start > lastIndex) nodes.push(text.slice(lastIndex, start));
    if (!trimmed.startsWith('/') && !isAllowedLink(trimmed)) {
      // 허용 목록 밖 주소는 링크로 만들지 않고 글자 그대로 둔다.
      nodes.push(trimmed);
    } else if (trimmed.startsWith('/')) {
      nodes.push(
        <Link key={key++} href={trimmed} className={linkClass}>
          {trimmed}
        </Link>,
      );
    } else {
      nodes.push(
        <a
          key={key++}
          href={trimmed}
          target="_blank"
          rel="noopener noreferrer"
          className={linkClass}
        >
          {trimmed}
        </a>,
      );
    }
    lastIndex = start + trimmed.length;
  }
  if (lastIndex < text.length) nodes.push(text.slice(lastIndex));
  return nodes;
}
