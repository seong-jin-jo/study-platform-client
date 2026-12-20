import { matchHas } from 'next/dist/shared/lib/router/utils/prepare-destination';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { STAGING_ROBOTS_HEADER } from '@/config/staging-robots-header';

// Next 가 실제로 쓰는 host 조건 판정 함수로 확인한다.
const applies = (host: string) =>
  matchHas(
    { headers: { host } } as Parameters<typeof matchHas>[0],
    {},
    STAGING_ROBOTS_HEADER.has,
  ) !== false;

describe('테스트 사이트 색인 금지 헤더', () => {
  it('테스트 사이트의 모든 경로에 noindex 를 붙인다', () => {
    expect(applies('test.zeroone.it.kr')).toBe(true);
    expect(applies('test.zeroone.it.kr:443')).toBe(true);
    expect(STAGING_ROBOTS_HEADER.source).toBe('/(.*)');
    expect(STAGING_ROBOTS_HEADER.headers).toEqual([
      { key: 'X-Robots-Tag', value: 'noindex' },
    ]);
  });

  it.each([
    'www.zeroone.it.kr',
    'zeroone.it.kr',
    'www.zeroone.it.kr:443',
    'builder.zeroone.it.kr',
    'testXzeroone.it.kr',
    'www.test.zeroone.it.kr.example.com',
  ])('%s 에는 붙지 않는다', (host) => {
    expect(applies(host)).toBe(false);
  });

  it('설정에서 noindex 는 이 규칙 한 곳에만 있다', () => {
    const source = readFileSync(
      join(__dirname, '..', '..', '..', 'next.config.ts'),
      'utf-8',
    );
    expect(source.match(/^ {6}STAGING_ROBOTS_HEADER,$/gm)).toHaveLength(1);
    expect(source).not.toMatch(/X-Robots-Tag|noindex/i);
  });
});
