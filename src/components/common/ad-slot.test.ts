import { createRequire } from 'node:module';
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import AdSlot from './ad-slot';

const require = createRequire(import.meta.url);
const { JSDOM } = require('jsdom') as {
  JSDOM: new (
    html: string,
    options: { url: string },
  ) => { window: Window & typeof globalThis };
};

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
  let root: Root | undefined;
  let container: HTMLDivElement | undefined;
  let dom: { window: Window & typeof globalThis } | undefined;

  beforeEach(() => {
    vi.unstubAllEnvs();
  });

  afterEach(async () => {
    if (root) {
      await act(async () => root?.unmount());
    }
    container?.remove();
    dom?.window.close();
    root = undefined;
    container = undefined;
    dom = undefined;
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it('AD-01 클라이언트 ID가 없으면 스크립트 없이 자체 공부방 홍보를 렌더한다', () => {
    vi.stubEnv('NEXT_PUBLIC_GOOGLE_ADSENSE_CLIENT_ID', '');
    vi.stubEnv('NEXT_PUBLIC_GOOGLE_ADSENSE_SLOT_ID', '');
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

  it('AD-02 클라이언트와 단위 ID가 있으면 AdSense 단위를 렌더한다', () => {
    vi.stubEnv(
      'NEXT_PUBLIC_GOOGLE_ADSENSE_CLIENT_ID',
      'ca-pub-1234567890123456',
    );
    vi.stubEnv('NEXT_PUBLIC_GOOGLE_ADSENSE_SLOT_ID', '1234567890');
    const markup = renderToStaticMarkup(
      createElement(AdSlot, { placement: 'community' }),
    );

    expect(markup).toContain('data-ad-mode="adsense"');
    expect(markup).toContain('data-ad-client="ca-pub-1234567890123456"');
    expect(markup).toContain('data-ad-slot="1234567890"');
    expect(markup).toContain('data-full-width-responsive="false"');
    expect(markup).toContain(
      'height:var(--spacing-ad-banner-frame);width:100%',
    );
    expect(markup).not.toContain('data-ad-format="auto"');
    expect(markup).toContain('pagead2.googlesyndication.com');
    expect(markup).not.toContain('aria-label="AD"');
    expect(markup).not.toContain('>AD<');
    expect(markup).not.toContain('인사이트 섬');
  });

  it('AD-03 단위 ID가 빠지면 승인 전 상태로 안전하게 되돌아간다', () => {
    vi.stubEnv(
      'NEXT_PUBLIC_GOOGLE_ADSENSE_CLIENT_ID',
      'ca-pub-1234567890123456',
    );
    vi.stubEnv('NEXT_PUBLIC_GOOGLE_ADSENSE_SLOT_ID', '');
    const markup = renderToStaticMarkup(
      createElement(AdSlot, { placement: 'insights' }),
    );

    expect(markup).toContain('data-ad-mode="promotion"');
    expect(markup).toContain('읽은 주제를 같이 시험할 공부방');
    expect(markup).not.toContain('pagead2.googlesyndication.com');
  });

  it('AD-04 글 상세 AdSense 단위는 승인 높이 270px 토큰을 사용한다', () => {
    vi.stubEnv(
      'NEXT_PUBLIC_GOOGLE_ADSENSE_CLIENT_ID',
      'ca-pub-1234567890123456',
    );
    vi.stubEnv('NEXT_PUBLIC_GOOGLE_ADSENSE_SLOT_ID', '1234567890');
    const markup = renderToStaticMarkup(
      createElement(AdSlot, { placement: 'insight-article' }),
    );

    expect(markup).toContain('h-ad-article-frame');
    expect(markup).toContain(
      'height:var(--spacing-ad-article-frame);width:100%',
    );
  });

  it('AD-05 AdSense가 미채움 상태를 알리면 같은 칸을 자체 홍보로 대체한다', async () => {
    vi.stubEnv(
      'NEXT_PUBLIC_GOOGLE_ADSENSE_CLIENT_ID',
      'ca-pub-1234567890123456',
    );
    vi.stubEnv('NEXT_PUBLIC_GOOGLE_ADSENSE_SLOT_ID', '1234567890');
    dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'http://localhost',
    });
    vi.stubGlobal('window', dom.window);
    vi.stubGlobal('document', dom.window.document);
    vi.stubGlobal('navigator', dom.window.navigator);
    vi.stubGlobal('MutationObserver', dom.window.MutationObserver);
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    container = document.createElement('div');
    document.body.append(container);
    root = createRoot(container);

    await act(async () => {
      root?.render(createElement(AdSlot, { placement: 'community' }));
    });
    const adUnit = container.querySelector<HTMLElement>('ins.adsbygoogle');
    expect(adUnit).not.toBeNull();

    await act(async () => {
      adUnit?.setAttribute('data-ad-status', 'unfilled');
      await Promise.resolve();
    });

    // community 칸은 자체 홍보가 없다. 미채움 ins 를 남겨 두고 CSS 로 칸을 숨긴다.
    expect(container.querySelector('aside')?.className).toContain(
      'has-[ins[data-ad-status=unfilled]]:hidden',
    );
    expect(container.textContent).toBe('');
    expect(container.textContent).not.toContain('AD');
  });

  it('AD-06 홈 글 사이(home-feed) 칸은 120px 높이로 AdSense 를 띄우고 미채움이면 아티클 홍보로 바꾼다', async () => {
    vi.stubEnv(
      'NEXT_PUBLIC_GOOGLE_ADSENSE_CLIENT_ID',
      'ca-pub-1234567890123456',
    );
    vi.stubEnv('NEXT_PUBLIC_GOOGLE_ADSENSE_SLOT_ID', '1234567890');
    const markup = renderToStaticMarkup(
      createElement(AdSlot, { placement: 'home-feed' }),
    );
    expect(markup).toContain('data-ad-mode="adsense"');
    expect(markup).toContain('h-ad-banner-frame');
    expect(markup).toContain(
      'height:var(--spacing-ad-banner-frame);width:100%',
    );

    dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'http://localhost',
    });
    vi.stubGlobal('window', dom.window);
    vi.stubGlobal('document', dom.window.document);
    vi.stubGlobal('navigator', dom.window.navigator);
    vi.stubGlobal('MutationObserver', dom.window.MutationObserver);
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    container = document.createElement('div');
    document.body.append(container);
    root = createRoot(container);

    await act(async () => {
      root?.render(createElement(AdSlot, { placement: 'home-feed' }));
    });
    const adUnit = container.querySelector<HTMLElement>('ins.adsbygoogle');
    expect(adUnit?.getAttribute('data-ad-placement')).toBe('home-feed');

    await act(async () => {
      adUnit?.setAttribute('data-ad-status', 'unfilled');
      await Promise.resolve();
    });

    expect(container.querySelector('ins.adsbygoogle')).toBeNull();
    expect(container.textContent).toContain(
      '만들고 운영하며 겪은 일을 읽어 보세요',
    );
  });

  it('AD-07 광고 스크립트가 아직 없을 때 마운트돼도 광고 요청을 큐에 넣는다', async () => {
    vi.stubEnv(
      'NEXT_PUBLIC_GOOGLE_ADSENSE_CLIENT_ID',
      'ca-pub-1234567890123456',
    );
    vi.stubEnv('NEXT_PUBLIC_GOOGLE_ADSENSE_SLOT_ID', '1234567890');
    dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'http://localhost',
    });
    vi.stubGlobal('window', dom.window);
    vi.stubGlobal('document', dom.window.document);
    vi.stubGlobal('navigator', dom.window.navigator);
    vi.stubGlobal('MutationObserver', dom.window.MutationObserver);
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    expect(dom.window.adsbygoogle).toBeUndefined();
    container = document.createElement('div');
    document.body.append(container);
    root = createRoot(container);

    await act(async () => {
      root?.render(createElement(AdSlot, { placement: 'home-feed' }));
    });

    expect(dom.window.adsbygoogle).toHaveLength(1);
  });
});
