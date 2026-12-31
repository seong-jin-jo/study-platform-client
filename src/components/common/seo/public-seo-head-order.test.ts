import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

// React 는 title·meta·link 를 head 로 올린다. 화면 조각(fragment)의 첫 요소가 이것이면
// Next 의 이동 스크롤 처리(layout-router 의 findDOMNode)가 head 안의 크기 없는 요소만 보고
// 스크롤을 건너뛴다. 목록에서 내려가 누른 상세가 푸터부터 보이던 원인이다.
const APP_DIR = path.join(process.cwd(), 'src/app');

const pageFiles = readdirSync(APP_DIR, { recursive: true, encoding: 'utf8' })
  .filter((file) => file.endsWith('page.tsx'))
  .map((file) => ({
    file,
    source: readFileSync(path.join(APP_DIR, file), 'utf8'),
  }))
  .filter(({ source }) => source.includes('<PublicSeoHead'));

describe('PublicSeoHead 위치', () => {
  it('SCROLL-1 PublicSeoHead 를 쓰는 화면을 찾는다', () => {
    expect(pageFiles.length).toBeGreaterThanOrEqual(8);
  });

  it.each(
    pageFiles,
  )('SCROLL-2 $file 은 화면 조각을 PublicSeoHead 로 시작하지 않는다', ({
    source,
  }) => {
    expect(source).not.toMatch(
      /<>\s*(\{\/\*(?:(?!\*\/)[\s\S])*\*\/\}\s*)?<PublicSeoHead/,
    );
  });
});
