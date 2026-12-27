// @vitest-environment jsdom

import { act, createElement, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.stubEnv('NEXT_PUBLIC_CLARITY_PROJECT_ID', 'clarity-test');
vi.mock('next/navigation', () => ({ usePathname: () => '/insights' }));
vi.mock('next/script', () => ({
  default: ({ id }: { id: string; children?: ReactNode }) =>
    createElement('i', { 'data-script': id }),
}));

vi.mock('@next/third-parties/google', () => ({
  GoogleTagManager: () => createElement('i', { 'data-script': 'gtm' }),
}));

const { isAnalyticsHost } = await import('./analytics-host');
const { default: AdPixelsScript } = await import('./ad-pixels-script');
const { default: GtmScript } = await import('./gtm-script');
const { default: ClarityScript } = await import('./clarity-script');
const { GoogleAnalyticsCookieSafe } = await import(
  './google-analytics-cookie-safe'
);

(
  globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

// 단위 설정이 시험마다 window·document 를 지운다. 붙잡아 두었다가 다시 건다.
const testDocument = document;
const testWindow = window;
const testDom = (
  globalThis as unknown as {
    jsdom: { reconfigure: (options: { url: string }) => void };
  }
).jsdom;

beforeEach(() => {
  vi.stubGlobal('document', testDocument);
  vi.stubGlobal('window', testWindow);
});

const loadedScripts = async (url: string) => {
  testDom.reconfigure({ url });
  const container = document.createElement('div');
  const root = createRoot(container);
  await act(async () =>
    root.render(
      createElement(
        'div',
        null,
        createElement(GtmScript, { gtmId: 'gtm-test' }),
        createElement(AdPixelsScript),
        createElement(ClarityScript),
        createElement(GoogleAnalyticsCookieSafe, { gaId: 'ga-test' }),
      ),
    ),
  );
  const ids = [...container.querySelectorAll('[data-script]')].map((node) =>
    node.getAttribute('data-script'),
  );
  await act(async () => root.unmount());
  return ids;
};

describe('광고·통계 로더는 운영 주소에서만 돈다', () => {
  it('주소 판정', () => {
    expect(isAnalyticsHost('www.zeroone.it.kr')).toBe(true);
    expect(isAnalyticsHost('zeroone.it.kr')).toBe(true);
    for (const host of [
      'localhost',
      '127.0.0.1',
      'test.zeroone.it.kr',
      'preview.vercel.app',
      'www.zeroone.it.kr.example.com',
    ]) {
      expect(isAnalyticsHost(host)).toBe(false);
    }
  });

  it('운영 주소면 GTM·픽셀·Clarity·GA4 를 로드한다', async () => {
    expect(await loadedScripts('https://www.zeroone.it.kr/insights')).toEqual([
      'gtm',
      'meta-pixel-init',
      'karrot-pixel-init',
      'ms-clarity',
      '_ga-cookie-safe-init',
      '_ga-cookie-safe-lib',
    ]);
  });

  it.each([
    'http://localhost:3000/',
    'https://test.zeroone.it.kr/',
  ])('%s 에서는 아무것도 로드하지 않는다', async (url) => {
    expect(await loadedScripts(url)).toEqual([]);
  });
});
