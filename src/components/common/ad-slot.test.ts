import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('next/image', () => ({
  default: ({ alt = '', ...props }: Record<string, unknown>) =>
    createElement('img', { ...props, alt }),
}));
vi.mock('next/link', () => ({
  default: ({ children, ...props }: Record<string, unknown>) =>
    createElement('a', props, children as never),
}));
vi.mock('next/script', () => ({
  default: ({
    onReady: _onReady,
    strategy: _strategy,
    ...props
  }: Record<string, unknown>) => createElement('script', props),
}));

describe('AD 슬롯 환경 계약', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.unstubAllEnvs();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('AD-01 클라이언트 ID가 없으면 스크립트 없이 자체 공부방 홍보를 렌더한다', async () => {
    vi.stubEnv('NEXT_PUBLIC_GOOGLE_ADSENSE_CLIENT_ID', '');
    vi.stubEnv('NEXT_PUBLIC_GOOGLE_ADSENSE_SLOT_ID', '');
    const { default: AdSlot } = await import('./ad-slot');
    const markup = renderToStaticMarkup(
      createElement(AdSlot, { placement: 'home' }),
    );

    expect(markup).toContain('data-ad-mode="promotion"');
    expect(markup).toContain('같이 막힌 곳을 풀 공부방');
    expect(markup).not.toContain('>AD<');
    expect(markup).not.toContain('aria-label="AD"');
    expect(markup).not.toContain('pagead2.googlesyndication.com');
    expect(markup).not.toContain('adsbygoogle');
  });

  it('AD-02 클라이언트와 단위 ID가 있으면 AdSense 단위를 렌더한다', async () => {
    vi.stubEnv(
      'NEXT_PUBLIC_GOOGLE_ADSENSE_CLIENT_ID',
      'ca-pub-1234567890123456',
    );
    vi.stubEnv('NEXT_PUBLIC_GOOGLE_ADSENSE_SLOT_ID', '1234567890');
    const { default: AdSlot } = await import('./ad-slot');
    const markup = renderToStaticMarkup(
      createElement(AdSlot, { placement: 'community' }),
    );

    expect(markup).toContain('data-ad-mode="adsense"');
    expect(markup).toContain('data-ad-client="ca-pub-1234567890123456"');
    expect(markup).toContain('data-ad-slot="1234567890"');
    expect(markup).toContain('pagead2.googlesyndication.com');
    expect(markup).not.toContain('aria-label="AD"');
    expect(markup).not.toContain('>AD<');
    expect(markup).not.toContain('인사이트 섬이 열려 있어요');
  });

  it('AD-03 단위 ID가 빠지면 승인 전 상태로 안전하게 되돌아간다', async () => {
    vi.stubEnv(
      'NEXT_PUBLIC_GOOGLE_ADSENSE_CLIENT_ID',
      'ca-pub-1234567890123456',
    );
    vi.stubEnv('NEXT_PUBLIC_GOOGLE_ADSENSE_SLOT_ID', '');
    const { default: AdSlot } = await import('./ad-slot');
    const markup = renderToStaticMarkup(
      createElement(AdSlot, { placement: 'insights' }),
    );

    expect(markup).toContain('data-ad-mode="promotion"');
    expect(markup).toContain('지금 열려 있는 섬');
    expect(markup).not.toContain('pagead2.googlesyndication.com');
  });
});
