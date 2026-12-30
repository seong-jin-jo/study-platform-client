import { describe, expect, it, vi } from 'vitest';

vi.mock('next/font/google', () => ({
  Corinthia: () => ({ className: '', variable: '' }),
}));
vi.mock('next/font/local', () => ({
  default: () => ({ className: '', variable: '' }),
}));

describe('root layout site verification', () => {
  it('keeps both Naver Search Advisor ownership tokens', async () => {
    const { metadata } = await import('./layout');
    const naver = metadata.verification?.other?.['naver-site-verification'];

    expect(naver).toEqual([
      '082fcef8be7933255ee064050dddafc630e0c0f3',
      '7b015e3a6a640670a60dab71e53f01f94d04b57a',
    ]);
  }, 60_000);
});
