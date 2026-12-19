import { describe, expect, it } from 'vitest';
import { resolveNewsSourceLogo } from './news-source-logo';

const base = { domain: '', sourceLabel: '', originalUrl: '' };

describe('resolveNewsSourceLogo', () => {
  it('도메인으로 토스·네이버·카카오 로고를 고른다', () => {
    expect(resolveNewsSourceLogo({ ...base, domain: 'toss.tech' })?.name).toBe(
      '토스',
    );
    expect(
      resolveNewsSourceLogo({ ...base, domain: 'd2.naver.com' })?.name,
    ).toBe('네이버');
    expect(
      resolveNewsSourceLogo({ ...base, domain: 'www.tech.kakao.com' })?.name,
    ).toBe('카카오');
  });

  it('medium 의 당근 글은 출처 이름이나 주소로 당근 로고를 고른다', () => {
    expect(
      resolveNewsSourceLogo({
        ...base,
        domain: 'medium.com',
        sourceLabel: '당근 테크',
      })?.name,
    ).toBe('당근');
    expect(
      resolveNewsSourceLogo({
        ...base,
        domain: 'medium.com',
        originalUrl: 'https://medium.com/daangn/abc',
      })?.name,
    ).toBe('당근');
  });

  it('모르는 출처는 로고 없이 둔다', () => {
    expect(
      resolveNewsSourceLogo({
        ...base,
        domain: 'medium.com',
        originalUrl: 'https://medium.com/other/x',
      }),
    ).toBeNull();
    expect(
      resolveNewsSourceLogo({
        ...base,
        domain: 'github.com',
        sourceLabel: '회원',
      }),
    ).toBeNull();
  });
});
