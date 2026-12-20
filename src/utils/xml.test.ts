import { describe, expect, it } from 'vitest';
import { escapeXml } from '@/utils/xml';

describe('escapeXml', () => {
  it('금지된 제어문자만 지우고 탭·줄바꿈·한글·이모지는 남긴다', () => {
    const forbidden = Array.from({ length: 0x20 }, (_, code) =>
      String.fromCharCode(code),
    ).join('');
    expect(escapeXml(forbidden)).toBe('\t\n\r');
    expect(escapeXml('가\u0000나🚀')).toBe('가나🚀');
  });

  it('XML 특수문자를 바꾼다', () => {
    expect(escapeXml(`<a href="x">&'`)).toBe(
      '&lt;a href=&quot;x&quot;&gt;&amp;&apos;',
    );
  });
});
