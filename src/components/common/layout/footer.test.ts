import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Footer } from './footer';

const html = renderToStaticMarkup(createElement(Footer));

describe('푸터 개인정보처리방침 링크', () => {
  it('PRIVACY-030 같은 사이트의 /privacy 로 연결되고 새 탭·외부 링크가 아니다', () => {
    const anchor = html.match(/<a[^>]*href="\/privacy"[^>]*>/)?.[0] ?? '';
    expect(anchor).not.toBe('');
    expect(anchor).not.toContain('target=');
    expect(html).not.toContain('notion.site');
  });
});

describe('Footer 링크 누름 크기', () => {
  const anchors: string[] = html.match(/<a [^>]*>[^<]*<\/a>/g) ?? [];

  it('개인정보처리방침·About 링크는 44px 토큰과 세로 가운데 정렬을 가진다', () => {
    const targets = anchors.filter(
      (anchor) =>
        anchor.includes('개인정보처리방침') ||
        anchor.includes('About (English)'),
    );
    expect(targets).toHaveLength(2);
    for (const anchor of targets) {
      expect(anchor).toContain('min-h-550');
      expect(anchor).toContain('items-center');
    }
  });

  it('링크 줄은 flex-wrap 이라 좁은 폭에서 링크가 세로로 쪼개지지 않는다', () => {
    expect(html).toContain(
      'flex flex-wrap items-center gap-x-400 gap-y-100 font-designer-14r',
    );
  });

  it('누름 대상이 아닌 이용약관 문구는 링크로 만들지 않는다', () => {
    expect(anchors.some((anchor) => anchor.includes('이용약관'))).toBe(false);
  });
});
