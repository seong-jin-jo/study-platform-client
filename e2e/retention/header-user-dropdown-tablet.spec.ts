import {
  type APIRequestContext,
  expect,
  type Page,
  test,
} from '@playwright/test';

const WEB_BASE_URL = process.env.E2E_BASE_URL ?? 'https://test.zeroone.it.kr';
const API_ORIGIN =
  process.env.E2E_API_BASE_URL ?? 'https://test-api.zeroone.it.kr';

test.use({ storageState: { cookies: [], origins: [] } });

interface ApiEnvelope<T> {
  content: T;
}

function requiredMemberId(): number {
  const value = Number(process.env.E2E_F8_MEMBER_ID?.trim());
  if (!Number.isSafeInteger(value) || value <= 0) {
    throw new Error('E2E_F8_MEMBER_ID must be a positive integer');
  }
  return value;
}

async function authenticatePage(
  page: Page,
  request: APIRequestContext,
): Promise<void> {
  const response = await request.get(
    `${API_ORIGIN}/api/v1/tokens/token?member-id=${requiredMemberId()}&role-id=ROLE_MEMBER`,
  );
  expect(response.status(), 'QA token mint failed').toBe(200);
  const body = (await response.json()) as ApiEnvelope<{ accessToken: string }>;
  expect(body.content.accessToken).toBeTruthy();

  const target = new URL(WEB_BASE_URL);
  await page.context().addCookies([
    {
      name: 'accessToken',
      value: body.content.accessToken,
      domain: target.hostname,
      path: '/',
      httpOnly: false,
      secure: target.protocol === 'https:',
      sameSite: 'Lax',
    },
  ]);
}

for (const width of [768, 820, 1023]) {
  test(`F-8 ${width}px 회원 헤더 사용자 메뉴가 열리고 로그아웃을 노출한다 @responsive`, async ({
    page,
    request,
  }) => {
    const consoleErrors: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') consoleErrors.push(message.text());
    });
    page.on('pageerror', (error) => consoleErrors.push(error.message));

    await page.setViewportSize({ width, height: 900 });
    await authenticatePage(page, request);
    await page.goto('/community', { waitUntil: 'networkidle' });

    const header = page.locator('header.app-shell-header');
    const trigger = header.getByRole('button', { name: '사용자 메뉴' });
    await expect(trigger).toBeVisible();
    const triggerBox = await trigger.boundingBox();
    expect(triggerBox?.height).toBeGreaterThanOrEqual(44);

    await trigger.click();
    const menu = page.locator('[data-slot="dropdown-menu-content"]');
    await expect(menu).toBeVisible();
    await expect(menu.getByText('로그아웃', { exact: true })).toBeVisible();

    const headerBox = await header.boundingBox();
    expect(headerBox?.height).toBeLessThanOrEqual(64);
    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(hasHorizontalOverflow).toBe(false);
    expect(consoleErrors).toEqual([]);
  });
}
