import { readFileSync } from 'node:fs';
import path from 'node:path';
import postcss, { type Rule } from 'postcss';
import { describe, expect, it } from 'vitest';

// 폰 390 에서 떠 있는 상담 캐릭터·손잡이의 자리. 브라우저 없이 CSS 선언을 px 로 계산한다.
const read = (file: string) =>
  readFileSync(path.join(process.cwd(), file), 'utf8');
const globalCss = read('src/app/global.css');
const chat = postcss.parse(
  read('src/features/zerowoni-chat/ui/zerowoni-chat.css'),
);

const spacing = (name: string) =>
  Number(
    globalCss.match(new RegExp(`--spacing-${name}:\\s*(\\d+)px`))?.[1] ?? NaN,
  );
const TABBAR = spacing('700') + 1;
const SAFE_AREA = 34;
const CHARACTER_HEIGHT = 44;
const HOP = 10;

// 이 CSS 가 쓰는 것만 계산한다: px, calc(...), max(a, b), 더하기.
const splitTopLevel = (text: string, separator: string): string[] => {
  const parts = [''];
  let depth = 0;
  for (const char of text) {
    if (char === '(') depth += 1;
    if (char === ')') depth -= 1;
    if (char === separator && depth === 0) parts.push('');
    else parts[parts.length - 1] += char;
  }
  return parts.map((part) => part.trim());
};

const sum = (expression: string): number =>
  splitTopLevel(expression, '+').reduce((total, term) => {
    const call = term.match(/^(calc|max)\(([\s\S]*)\)$/);
    if (!call) return total + Number(term.replace(/px$/, ''));
    const [, name, inner] = call;
    return (
      total +
      (name === 'max'
        ? Math.max(...splitTopLevel(inner, ',').map(sum))
        : sum(inner))
    );
  }, 0);

const toPx = (value: string): number =>
  sum(
    value
      .replace(/var\(--tabbar-height\)/g, `${TABBAR}px`)
      .replace(/var\(--sat-b\)/g, `${SAFE_AREA}px`)
      .replace(/var\(--zerowoni-lift, 0px\)/g, '0px')
      .replace(/var\(--spacing-(\d+)\)/g, (_, name) => `${spacing(name)}px`)
      .trim(),
  );

// 미디어 조건 없는(폰 기본) 규칙과, 폰 전용 미디어 규칙만 본다.
const phoneValue = (selector: string, prop: string) => {
  let found: string | undefined;
  chat.walkRules((rule: Rule) => {
    const parent = rule.parent as { type: string; params?: string };
    const phone =
      parent.type === 'root' || parent.params === '(max-width: 767.98px)';
    if (!phone || rule.selector.replace(/\s+/g, ' ') !== selector) return;
    rule.walkDecls(prop, (decl) => {
      found = decl.value;
    });
  });
  if (!found) throw new Error(`${selector} 에 ${prop} 이 없다`);
  return toPx(found);
};

describe('POS 폰 떠 있는 상담 버튼 자리', () => {
  it.each([
    '.zerowoni-dock',
    '.zerowoni-dismiss',
    '.zerowoni-recall',
  ])('POS-1 %s 는 하단 메뉴와 안전영역 위에 있다', (selector) => {
    expect(phoneValue(selector, 'bottom')).toBeGreaterThanOrEqual(
      TABBAR + SAFE_AREA,
    );
  });

  it('POS-2 푸터 없는 화면의 본문 끝은 캐릭터가 튀어 오른 높이보다 위에서 끝난다', () => {
    const padding = phoneValue(
      'body:has(.zerowoni-dock, .zerowoni-recall) main.mobile-floating-clearance.pb-tabbar',
      'padding-bottom',
    );
    expect(padding).toBeGreaterThanOrEqual(
      phoneValue('.zerowoni-dock', 'bottom') + CHARACTER_HEIGHT + HOP,
    );
  });

  it('POS-3 그 여백 규칙이 겨냥하는 main 은 (service) 레이아웃에 있다', () => {
    expect(read('src/app/(service)/layout.tsx')).toContain(
      'className="mobile-floating-clearance pb-tabbar',
    );
  });
});
