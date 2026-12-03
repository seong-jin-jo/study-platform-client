import { afterEach, describe, expect, it } from 'vitest';

import { GET } from './route';

const originalRelease = process.env.RELEASE_VERSION;
const originalCommit = process.env.GIT_COMMIT_SHA;

afterEach(() => {
  process.env.RELEASE_VERSION = originalRelease;
  process.env.GIT_COMMIT_SHA = originalCommit;
});

describe('GET /api/version', () => {
  it('S4-01 릴리스와 실제 빌드 커밋만 반환한다', async () => {
    process.env.RELEASE_VERSION = '0.10.14';
    process.env.GIT_COMMIT_SHA = '66451271c85f1b15c05ca4d2c0818a9786ddf282';

    const response = GET();

    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toBe('no-store');
    await expect(response.json()).resolves.toEqual({
      release: '0.10.14',
      commit: '66451271c85f1b15c05ca4d2c0818a9786ddf282',
    });
  });

  it('S4-01 metadata가 없거나 위조된 형식이면 실패로 닫는다', async () => {
    delete process.env.RELEASE_VERSION;
    process.env.GIT_COMMIT_SHA = 'not-a-commit';

    const response = GET();

    expect(response.status).toBe(503);
    expect(response.headers.get('cache-control')).toBe('no-store');
    await expect(response.json()).resolves.toEqual({
      error: 'release metadata unavailable',
    });
  });
});
