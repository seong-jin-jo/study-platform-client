import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { isLegacyRoute } from '@/features/auth/server/middleware/legacy-routes';

describe('관리자 왼쪽 메뉴', () => {
  it('P0026-6 메뉴 주소는 404 로 막힌 옛 주소를 가리키지 않는다', () => {
    const source = readFileSync(
      join(
        process.cwd(),
        'src/components/common/layout/sidebar/admin-sidebar.tsx',
      ),
      'utf8',
    );
    const hrefs = [...source.matchAll(/href="(\/admin[^"]*)"/g)].map(
      (m) => m[1],
    );

    expect(hrefs.length).toBeGreaterThan(3);
    expect(hrefs.filter(isLegacyRoute)).toEqual([]);
  });
});
