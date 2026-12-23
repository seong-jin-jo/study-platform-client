import type { ReactNode } from 'react';
import type { NewsSnsPost } from '@/types/news/home-news';
import { safeExternalUrl } from '@/utils/external-url';

export const LINK_REL = 'noopener noreferrer nofollow ugc';

type Platform = NewsSnsPost['platform'];

export const profileUrl = (platform: Platform, handle: string) =>
  platform === 'X'
    ? `https://x.com/${handle}`
    : `https://www.threads.com/@${handle}`;

const hashtagUrl = (platform: Platform, tag: string) =>
  platform === 'X'
    ? `https://x.com/hashtag/${encodeURIComponent(tag)}`
    : `https://www.threads.com/search?q=${encodeURIComponent(`#${tag}`)}`;

// URL 은 공백과 한글에서 끊는다. 멘션·해시태그는 앞이 줄머리·공백·여는 괄호일 때만 잡는다.
const URL_PART = '(https?:\\/\\/[^\\s\\u3131-\\u318E\\uAC00-\\uD7A3]+)';
const BOUNDARY = '(?<=^|[\\s(\\[])';
const MENTION_CHARS = {
  X: '[A-Za-z0-9_]{1,15}',
  Threads: '[A-Za-z0-9_.]{1,30}',
};
const TOKEN = {
  X: new RegExp(
    `${URL_PART}|(${BOUNDARY}@${MENTION_CHARS.X}(?![A-Za-z0-9_]))|(${BOUNDARY}#[\\p{L}\\p{N}_]+)`,
    'gu',
  ),
  Threads: new RegExp(
    `${URL_PART}|(${BOUNDARY}@${MENTION_CHARS.Threads})|(${BOUNDARY}#[\\p{L}\\p{N}_]+)`,
    'gu',
  ),
};
const TRAILING_PUNCT = /[.,;:!?'"。、…]+$/;
const OPEN_CLOSE: Record<string, string> = { ')': '(', ']': '[', '}': '{' };

/** URL 끝의 구두점과, 짝이 안 맞는 닫는 괄호를 뗀다. 짝이 맞는 괄호(wiki/A_(b))는 둔다. */
function trimUrl(raw: string): [string, string] {
  let url = raw;
  for (;;) {
    const punct = TRAILING_PUNCT.exec(url);
    if (punct) {
      url = url.slice(0, punct.index);
      continue;
    }
    const last = url.at(-1);
    const open = last ? OPEN_CLOSE[last] : undefined;
    if (open && url.split(open).length < url.split(last as string).length) {
      url = url.slice(0, -1);
      continue;
    }
    break;
  }
  return [url, raw.slice(url.length)];
}

/** 원문 글자는 바꾸지 않고 URL·@멘션·#해시태그에만 링크를 입힌다. 이어 붙이면 원문과 같다. */
export function linkifySnsText(text: string, platform: Platform): ReactNode[] {
  const nodes: ReactNode[] = [];
  let cursor = 0;
  for (const match of text.matchAll(TOKEN[platform])) {
    const start = match.index ?? 0;
    let label = match[0];
    let href: string | null = null;
    if (match[1]) {
      const [url] = trimUrl(label);
      label = url;
      href = safeExternalUrl(url) ?? null;
    } else if (match[2]) {
      label = label.replace(/\.+$/, '');
      href = label.length > 1 ? profileUrl(platform, label.slice(1)) : null;
    } else {
      href = hashtagUrl(platform, label.slice(1));
    }
    if (!href) continue;
    if (start > cursor) nodes.push(text.slice(cursor, start));
    nodes.push(
      <a
        key={start}
        href={href}
        target="_blank"
        rel={LINK_REL}
        className="text-text-brand hover:underline"
        data-sns-text-link
      >
        {label}
      </a>,
    );
    cursor = start + label.length;
  }
  if (cursor < text.length) nodes.push(text.slice(cursor));
  return nodes;
}
