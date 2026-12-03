import { expect, test, type Page } from '@playwright/test';
import {
  fixtureApiReachable,
  fixtureMissingReason,
} from '../support/fixture-api';

const evidenceDirectory = 'docs/qa/ad-slots-v0.4.0-gpt-codex';
const maxAdSlotCls = 0.001;
const baseUrl =
  process.env.E2E_BASE_URL?.trim() ?? 'https://test.zeroone.it.kr';
const runsAgainstStaging = new URL(baseUrl).hostname === 'test.zeroone.it.kr';
const articlePath = runsAgainstStaging
  ? '/insights/index-made-query-slower'
  : '/insights/dep-article-1';

const screens = [
  { name: 'home', path: '/', testId: 'home-ad-slot' },
  {
    name: 'community',
    path: '/community',
    testId: 'ad-slot-community',
  },
  { name: 'insights', path: '/insights', testId: 'ad-slot-insights' },
  {
    name: 'article',
    path: articlePath,
    testId: 'ad-slot-insight-article',
  },
] as const;

const viewports = [
  { width: 390, height: 844 },
  { width: 820, height: 900 },
  { width: 1280, height: 900 },
] as const;

declare global {
  interface Window {
    __adSlotCls?: number;
    __pageCls?: number;
  }
}

const installClsObserver = async (page: Page) => {
  await page.addInitScript(() => {
    window.__adSlotCls = 0;
    window.__pageCls = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const shift = entry as PerformanceEntry & {
          hadRecentInput: boolean;
          sources?: Array<{ node?: Node | null }>;
          value: number;
        };
        if (shift.hadRecentInput) continue;
        window.__pageCls! += shift.value;
        const includesAdSlot = shift.sources?.some(({ node }) => {
          if (!(node instanceof Element)) return false;
          return Boolean(node.closest('[data-testid*="ad-slot"]'));
        });
        if (includesAdSlot) window.__adSlotCls! += shift.value;
      }
    }).observe({ type: 'layout-shift', buffered: true });
  });
};

let fixtureReady = false;
test.beforeAll(async () => {
  fixtureReady = runsAgainstStaging || (await fixtureApiReachable());
});
test.beforeEach(() => {
  test.skip(!fixtureReady, fixtureMissingReason);
});

for (const viewport of viewports) {
  test(`ad slots keep their reserved geometry at ${viewport.width}px`, async ({
    page,
  }, testInfo) => {
    testInfo.annotations.push({ type: 'ad slots', description: 'no-id' });
    const consoleErrors: string[] = [];
    const measurements: Array<{
      adSlotCls: number;
      height: number;
      mode: string | null;
      pageCls: number;
      screen: string;
      width: number;
    }> = [];

    page.on('console', (message) => {
      if (message.type() === 'error') consoleErrors.push(message.text());
    });
    page.on('pageerror', (error) => consoleErrors.push(error.message));
    await page.setViewportSize(viewport);
    await installClsObserver(page);

    for (const screen of screens) {
      await page.goto(screen.path, { waitUntil: 'domcontentloaded' });
      const slot = page.getByTestId(screen.testId);
      await expect(slot).toBeVisible();
      const initialHeight = await slot.evaluate(
        (element) => element.getBoundingClientRect().height,
      );
      // networkidle 은 Playwright 공식이 시험에 쓰지 말라고 하는 대기(DISCOURAGED)이고,
      // 스테이징은 분석 태그·주기 요청 때문에 조용해지지 않는다. 결정적 신호로 대체한다:
      // 문서 load 완료 + 광고 칸 안 링크가 보일 때까지(expect 자동 대기).
      await page.waitForLoadState('load');
      await expect(slot.getByRole('link')).toBeVisible();
      await page.evaluate(
        () =>
          new Promise<void>((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
          ),
      );
      await expect(slot).toHaveAttribute('data-ad-mode', 'promotion');
      // 회장 결정 2026-11-18: 광고 칸에 'AD' 라벨을 쓰지 않는다.
      await expect(slot.getByText('AD', { exact: true })).toHaveCount(0);
      await expect(slot).not.toHaveAttribute('aria-label', 'AD');
      await expect(slot.getByRole('link')).toBeVisible();
      await expect(
        page.locator('script[src*="pagead2.googlesyndication.com"]'),
      ).toHaveCount(0);

      const geometry = await slot.evaluate((element) => {
        const rect = element.getBoundingClientRect();
        const style = window.getComputedStyle(element);
        return {
          bottom: rect.bottom,
          height: rect.height,
          left: rect.left,
          mode: element.getAttribute('data-ad-mode'),
          position: style.position,
          right: rect.right,
          width: rect.width,
        };
      });
      const cls = await page.evaluate(() => ({
        adSlot: window.__adSlotCls ?? 0,
        page: window.__pageCls ?? 0,
      }));

      expect(geometry.height).toBe(initialHeight);
      expect(geometry.height).toBe(
        screen.name === 'article' && viewport.width >= 1024 ? 270 : 120,
      );
      expect(geometry.left).toBeGreaterThanOrEqual(0);
      expect(geometry.right).toBeLessThanOrEqual(viewport.width);
      expect(geometry.position).not.toBe('fixed');
      expect(geometry.position).not.toBe('absolute');
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
      ).toBe(true);
      expect(cls.adSlot).toBeLessThanOrEqual(maxAdSlotCls);

      measurements.push({
        adSlotCls: cls.adSlot,
        height: geometry.height,
        mode: geometry.mode,
        pageCls: cls.page,
        screen: screen.name,
        width: geometry.width,
      });
      await page.screenshot({
        fullPage: true,
        path: `${evidenceDirectory}/${screen.name}-${viewport.width}.png`,
      });
    }

    console.info(
      `AD_SLOT_METRICS ${JSON.stringify({ viewport, measurements })}`,
    );
    await testInfo.attach(`ad-slot-metrics-${viewport.width}`, {
      body: Buffer.from(JSON.stringify(measurements, null, 2)),
      contentType: 'application/json',
    });
    expect(consoleErrors).toEqual([]);
  });
}
