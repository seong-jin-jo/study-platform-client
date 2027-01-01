// @vitest-environment jsdom

import { readFileSync } from 'node:fs';
import path from 'node:path';
import userEvent from '@testing-library/user-event';
import { act, createElement } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  pathname: '/',
  authenticated: false,
  track: vi.fn(),
}));

vi.mock('next/navigation', () => ({ usePathname: () => mocks.pathname }));
vi.mock('@/features/auth/model/use-auth', () => ({
  useAuthReady: () => ({ isAuthenticated: mocks.authenticated }),
}));
vi.mock('../model/track', () => ({ trackZerowoni: mocks.track }));

import { resetFirstVisitHintForTest } from './use-first-visit-hint';
import ZerowoniChatWidget from './zerowoni-chat-widget';

(
  globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

// 단위 setup 이 테스트마다 window·document 를 지우므로 먼저 붙잡아 둔다.
const testDocument = document;
const testWindow = window;

let root: Root;
let container: HTMLDivElement;

const click = async (selector: string) =>
  act(async () => {
    await userEvent.click(container.querySelector(selector) as Element);
  });

const mount = async () => {
  await act(async () => {
    root.render(createElement(ZerowoniChatWidget));
  });
};

const textStream = (chunks: string[]) =>
  new Response(
    new ReadableStream({
      start(controller) {
        const encoder = new TextEncoder();
        for (const chunk of chunks) controller.enqueue(encoder.encode(chunk));
        controller.close();
      },
    }),
    {
      headers: {
        'content-type': 'text/plain; charset=utf-8',
        'x-zerowoni-kind': 'reply',
      },
    },
  );

const usageResponse = (remaining = 37, limit = 100) =>
  new Response(JSON.stringify({ kind: 'usage', limit, remaining }), {
    headers: {
      'content-type': 'application/json',
      'x-zerowoni-kind': 'usage',
      'x-zerowoni-limit': String(limit),
      'x-zerowoni-remaining': String(remaining),
    },
  });

/** 패널을 열 때 나가는 사용량 GET 과 질문 POST 를 나눠 답하는 가짜 서버. */
const fakeServer = (
  onPost: () => Response | Promise<Response>,
  remaining = 37,
) =>
  vi.fn(async (_url: string, init?: RequestInit) =>
    init?.method === 'POST' ? onPost() : usageResponse(remaining),
  );

const setDesktop = (matches: boolean) => {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: () => ({ matches }),
  });
};

const loginResponse = () =>
  new Response(JSON.stringify({ kind: 'login_required' }), {
    headers: {
      'content-type': 'application/json',
      'x-zerowoni-kind': 'login_required',
    },
  });

beforeEach(() => {
  vi.stubGlobal('document', testDocument);
  vi.stubGlobal('window', testWindow);
  mocks.pathname = '/';
  mocks.authenticated = false;
  window.sessionStorage.clear();
  window.localStorage.clear();
  setDesktop(false);
  resetFirstVisitHintForTest();
  vi.stubGlobal(
    'fetch',
    fakeServer(() => textStream(['답'])),
  );
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
});

describe('ZW-07 위젯 렌더', () => {
  it('왼쪽 아래 고정 위치(zerowoni-dock)에 제로워니 버튼이 있다', async () => {
    await mount();
    const button = container.querySelector<HTMLButtonElement>(
      '[data-testid="zerowoni-widget"]',
    );
    expect(button).not.toBeNull();
    expect(button?.className).toContain('zerowoni-dock');
    expect(button?.getAttribute('aria-label')).toBe('제로워니와 상담하기');
    expect(container.querySelector('.zerowoni-bounce')).not.toBeNull();
  });

  it('움직이는 그림은 reduced-motion 에서 숨기고 정지 그림을 보여준다', async () => {
    await mount();
    const images = [...container.querySelectorAll('img')];
    const animated = images.filter((img) =>
      img.getAttribute('src')?.includes('zerowoni-walk'),
    );
    const still = images.find((img) =>
      img.getAttribute('src')?.includes('zerowoni-still'),
    );
    // 폰용·데스크톱용 걷는 그림이 모두 reduced-motion 에서 숨는다.
    expect(animated).toHaveLength(2);
    expect(animated[0].className).toContain('motion-reduce:hidden');
    expect(animated[1].className).toContain('motion-reduce:md:hidden');
    expect(still?.className).toContain('motion-reduce:block');
  });

  it('zerowoni-chat.css 가 reduced-motion 에서 통통 튀는 움직임을 멈춘다', () => {
    const css = readFileSync(
      path.join(
        process.cwd(),
        'src/features/zerowoni-chat/ui/zerowoni-chat.css',
      ),
      'utf8',
    );
    const block = css.slice(
      css.lastIndexOf('@media (prefers-reduced-motion: reduce)'),
    );
    expect(block).toContain('.zerowoni-bounce');
    expect(block).toContain('animation: none');
    expect(css).toContain('.zerowoni-dock');
    const dock = css.slice(css.indexOf('.zerowoni-dock {'));
    expect(dock.slice(0, dock.indexOf('}'))).toContain('var(--tabbar-height)');
    expect(dock.slice(0, dock.indexOf('}'))).toContain('var(--sat-b)');
  });

  it.each([
    '/admin/members',
    '/login',
    '/sign-up',
    '/class/a/lesson/1',
  ])('%s 에서는 위젯이 없다', async (pathname) => {
    mocks.pathname = pathname;
    await mount();
    expect(
      container.querySelector('[data-testid="zerowoni-widget"]'),
    ).toBeNull();
  });

  it('누르면 인사말, AI 배지, 빠른 질문 칩 3개가 있는 패널이 열린다', async () => {
    await mount();
    await act(async () => {
      await userEvent.click(
        container.querySelector('[data-testid="zerowoni-widget"]') as Element,
      );
    });
    const panel = container.querySelector('[data-testid="zerowoni-panel"]');
    expect(panel?.textContent).toContain('제로워니예요');
    expect(panel?.textContent).toContain('AI');
    expect(
      container.querySelectorAll('[data-testid="zerowoni-chips"] button'),
    ).toHaveLength(3);
    expect(mocks.track).toHaveBeenCalledWith('zerowoni_open');
  });
});

describe('ZW-08 질문과 로그인 카드 흐름', () => {
  it('칩을 누르면 답이 스트리밍되어 표시되고 send 이벤트가 나간다', async () => {
    vi.stubGlobal(
      'fetch',
      fakeServer(() => textStream(['안녕하세요, ', '/class 에서 봐요'])),
    );
    await mount();
    await act(async () => {
      await userEvent.click(
        container.querySelector('[data-testid="zerowoni-widget"]') as Element,
      );
    });
    await act(async () => {
      await userEvent.click(
        container.querySelector(
          '[data-testid="zerowoni-chips"] button',
        ) as Element,
      );
    });
    const log = container.querySelector('[data-testid="zerowoni-log"]');
    expect(log?.textContent).toContain('안녕하세요, /class 에서 봐요');
    expect(log?.querySelector('a[href="/class"]')).not.toBeNull();
    expect(mocks.track).toHaveBeenCalledWith('zerowoni_send', { turn: 1 });
  });

  it('서버가 로그인 요구를 주면 로그인 카드와 버튼이 나오고 대화가 보관된다', async () => {
    vi.stubGlobal(
      'fetch',
      fakeServer(() => loginResponse()),
    );
    await mount();
    await act(async () => {
      await userEvent.click(
        container.querySelector('[data-testid="zerowoni-widget"]') as Element,
      );
    });
    await act(async () => {
      await userEvent.click(
        container.querySelector(
          '[data-testid="zerowoni-chips"] button',
        ) as Element,
      );
    });
    const log = container.querySelector('[data-testid="zerowoni-log"]');
    expect(log?.textContent).toContain('로그인하면 이어서 상담할 수 있어요');
    expect(
      container.querySelector('[data-testid="zerowoni-login"]'),
    ).not.toBeNull();
    expect(mocks.track).toHaveBeenCalledWith('zerowoni_login_prompt_shown');
    const stored = JSON.parse(
      window.sessionStorage.getItem('zerowoni-chat:v1') ?? '{}',
    );
    expect(stored.pendingQuestion).toBe('어떤 클래스부터 들을까요?');
    expect(stored.open).toBe(true);
  });

  it('로그인 뒤 돌아오면 보관한 대화를 되살리고 못 받은 질문을 이어서 보낸다', async () => {
    window.sessionStorage.setItem(
      'zerowoni-chat:v1',
      JSON.stringify({
        open: true,
        pendingQuestion: '세 번째 질문',
        messages: [
          { id: 'u1', role: 'user', text: '첫 질문' },
          { id: 'a1', role: 'assistant', text: '첫 답' },
          { id: 'u3', role: 'user', text: '세 번째 질문' },
          { id: 'l1', role: 'assistant', text: '로그인하면', kind: 'login' },
        ],
      }),
    );
    mocks.authenticated = true;
    const fetchMock = fakeServer(() => textStream(['이어서 답해요']));
    vi.stubGlobal('fetch', fetchMock);
    await mount();
    await act(async () => {});

    const posts = fetchMock.mock.calls.filter(
      ([, init]) => init?.method === 'POST',
    );
    expect(posts).toHaveLength(1);
    const body = JSON.parse(posts[0][1]?.body as string);
    expect(body.messages.map((m: { content: string }) => m.content)).toEqual([
      '첫 질문',
      '첫 답',
      '세 번째 질문',
    ]);
    const log = container.querySelector('[data-testid="zerowoni-log"]');
    expect(log?.textContent).toContain('첫 질문');
    expect(log?.textContent).toContain('이어서 답해요');
    expect(
      container.querySelector('[data-testid="zerowoni-login"]'),
    ).toBeNull();
  });
});

describe('ZW-11 로그인 상태인데 서버가 계속 로그인을 요구할 때', () => {
  it('질문 1번에 POST 는 최대 2번이고, 로그인 버튼용 질문은 남는다', async () => {
    mocks.authenticated = true;
    const fetchMock = fakeServer(() => loginResponse());
    vi.stubGlobal('fetch', fetchMock);
    await mount();
    await click('[data-testid="zerowoni-widget"]');
    await click('[data-testid="zerowoni-chips"] button');
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 200));
    });
    const posts = fetchMock.mock.calls.filter(
      ([, init]) => init?.method === 'POST',
    );
    expect(posts).toHaveLength(2);
    expect(
      container.querySelector('[data-testid="zerowoni-login"]'),
    ).not.toBeNull();
  });
});

describe('ZW-09 데스크톱 크기·위치', () => {
  const css = readFileSync(
    path.join(process.cwd(), 'src/features/zerowoni-chat/ui/zerowoni-chat.css'),
    'utf8',
  );
  const blockAfter = (start: number) => {
    const open = css.indexOf('{', start);
    return css.slice(open, css.indexOf('}', open));
  };

  it('폰은 잘린 그림 비율 56x44 로 보이는 크기를 유지하고 768px 이상에서 150x118 로 키운다', () => {
    const sizeVars = '.zerowoni-dock,\n.zerowoni-hint {';
    const phone = blockAfter(css.indexOf(sizeVars));
    expect(phone).toContain('--zerowoni-w: 56px');
    expect(phone).toContain('--zerowoni-h: 44px');
    const desktopStart = css.indexOf(
      '@media (min-width: 768px) {\n  /* 데스크톱',
    );
    expect(desktopStart).toBeGreaterThan(0);
    const wide = blockAfter(
      css.indexOf(sizeVars.replace('\n', '\n  '), desktopStart),
    );
    expect(wide).toContain('--zerowoni-w: 150px');
    expect(wide).toContain('--zerowoni-h: 118px');
    const dock = blockAfter(css.indexOf('.zerowoni-dock {', desktopStart));
    // 구석에 박히지 않게 48px 여백을 둔다.
    expect(dock).toContain('left: var(--spacing-600)');
    expect(dock).toContain('bottom: var(--spacing-600)');
  });

  it('데스크톱 첫 방문에는 말풍선이 잠깐 뜨고 한 번 본 뒤에는 다시 뜨지 않는다', async () => {
    setDesktop(true);
    await mount();
    expect(
      container.querySelector('[data-testid="zerowoni-hint"]')?.textContent,
    ).toBe('궁금한 거 물어봐요');
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 1_100));
    });
    expect(window.localStorage.getItem('zerowoni-chat:hint-seen:v1')).toBe('1');

    // 페이지를 다시 연 것과 같게 판정을 비운다(본 표시는 localStorage 에 남아 있다).
    await act(async () => root.unmount());
    resetFirstVisitHintForTest();
    root = createRoot(container);
    await mount();
    expect(container.querySelector('[data-testid="zerowoni-hint"]')).toBeNull();
  });

  it('CSS 가 말풍선을 숨기고 있으면 본 것으로 저장하지 않는다', async () => {
    const style = document.createElement('style');
    style.textContent = '.zerowoni-hint { display: none; }';
    document.head.appendChild(style);
    setDesktop(true);
    await mount();
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 1_100));
    });
    expect(
      window.localStorage.getItem('zerowoni-chat:hint-seen:v1'),
    ).toBeNull();
    style.remove();
  });

  it('폰에서는 말풍선이 뜨지 않고, 눌러서 열면 말풍선이 사라진다', async () => {
    await mount();
    expect(container.querySelector('[data-testid="zerowoni-hint"]')).toBeNull();

    window.localStorage.clear();
    await act(async () => root.unmount());
    resetFirstVisitHintForTest();
    root = createRoot(container);
    setDesktop(true);
    await mount();
    expect(
      container.querySelector('[data-testid="zerowoni-hint"]'),
    ).not.toBeNull();
    await click('[data-testid="zerowoni-widget"]');
    expect(container.querySelector('[data-testid="zerowoni-hint"]')).toBeNull();
  });
});

describe('ZW-10 하루 한정 문구와 남은 횟수', () => {
  it('패널 머리에 한정 문구와 서버가 준 남은 횟수를 보여 준다', async () => {
    vi.stubGlobal(
      'fetch',
      fakeServer(() => textStream(['답']), 37),
    );
    await mount();
    await click('[data-testid="zerowoni-widget"]');
    await act(async () => {});
    expect(
      container.querySelector('[data-testid="zerowoni-usage"]')?.textContent,
    ).toBe('운영자가 가난해서 하루 100번만 답해요 · 오늘 남은 답변 37');
  });

  it('답을 받으면 응답 머리의 남은 횟수로 갱신한다', async () => {
    vi.stubGlobal(
      'fetch',
      fakeServer(() => {
        const response = textStream(['답이에요']);
        response.headers.set('x-zerowoni-limit', '100');
        response.headers.set('x-zerowoni-remaining', '36');
        return response;
      }, 37),
    );
    await mount();
    await click('[data-testid="zerowoni-widget"]');
    await act(async () => {});
    await click('[data-testid="zerowoni-chips"] button');
    expect(
      container.querySelector('[data-testid="zerowoni-usage"]')?.textContent,
    ).toContain('오늘 남은 답변 36');
  });

  it('남은 횟수를 모르면(서버 메모리 카운터) 한정 문구만 보여 준다', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response(JSON.stringify({ kind: 'usage', limit: 100 }), {
            headers: {
              'content-type': 'application/json',
              'x-zerowoni-limit': '100',
            },
          }),
      ),
    );
    await mount();
    await click('[data-testid="zerowoni-widget"]');
    await act(async () => {});
    expect(
      container.querySelector('[data-testid="zerowoni-usage"]')?.textContent,
    ).toBe('운영자가 가난해서 답할 수 있는 횟수가 하루에 정해져 있어요');
  });

  it('오늘 몫이 끝났으면 안내와 카톡 링크를 보이고 입력을 잠근다', async () => {
    vi.stubGlobal(
      'fetch',
      fakeServer(() => textStream(['답']), 0),
    );
    await mount();
    await click('[data-testid="zerowoni-widget"]');
    await act(async () => {});
    const log = container.querySelector('[data-testid="zerowoni-log"]');
    expect(log?.textContent).toContain('오늘 몫은 끝났어요, 내일 다시 와요');
    expect(log?.querySelector('a[href*="pf.kakao.com"]')).not.toBeNull();
    expect(
      container.querySelector<HTMLTextAreaElement>('textarea')?.disabled,
    ).toBe(true);
    expect(
      container.querySelector<HTMLButtonElement>(
        '[data-testid="zerowoni-chips"] button',
      )?.disabled,
    ).toBe(true);
  });
});

describe('BUG4 캐릭터 닫기', () => {
  const dismissSelector = '[data-testid="zerowoni-dismiss"]';
  const dismissedKey = 'zerowoni-chat:dismissed:v1';
  const dock = () => container.querySelector('[data-testid="zerowoni-widget"]');
  const remount = async () => {
    await act(async () => root.unmount());
    root = createRoot(container);
    await mount();
  };

  it('BUG4-1 닫으면 같은 탭에서는 새로고침해도 나타나지 않는다', async () => {
    await mount();
    expect(
      container.querySelector(dismissSelector)?.getAttribute('aria-label'),
    ).toBe('제로워니 닫기');
    await click(dismissSelector);
    expect(dock()).toBeNull();

    await remount();
    expect(dock()).toBeNull();
    expect(container.querySelector(dismissSelector)).toBeNull();
  });

  it('BUG4-3 새 탭(빈 sessionStorage)에서는 다시 나타난다', async () => {
    await mount();
    await click(dismissSelector);
    expect(window.localStorage.getItem(dismissedKey)).toBeNull();

    window.sessionStorage.clear();
    await remount();
    expect(dock()).not.toBeNull();
  });

  it('BUG4-4 예전에 영구로 닫은 값은 읽지 않고 지운다', async () => {
    window.localStorage.setItem(dismissedKey, '1');
    await mount();
    expect(dock()).not.toBeNull();
    expect(window.localStorage.getItem(dismissedKey)).toBeNull();
  });

  it('BUG4-5 닫은 탭에서는 로그인 뒤에도 못 받은 질문을 자동으로 보내지 않는다', async () => {
    window.sessionStorage.setItem(dismissedKey, '1');
    window.sessionStorage.setItem(
      'zerowoni-chat:v1',
      JSON.stringify({
        open: false,
        pendingQuestion: '못 받은 질문',
        messages: [
          { id: 'u1', role: 'user', text: '못 받은 질문' },
          { id: 'l1', role: 'assistant', text: '로그인하면', kind: 'login' },
        ],
      }),
    );
    mocks.authenticated = true;
    const fetchMock = fakeServer(() => textStream(['답']));
    vi.stubGlobal('fetch', fetchMock);
    await mount();
    await act(async () => {});

    expect(fetchMock).not.toHaveBeenCalled();
    expect(dock()).toBeNull();
  });

  // 서버에서 그린 HTML 위에 하이드레이션한다.
  const hydrate = async () => {
    const html = renderToString(createElement(ZerowoniChatWidget));
    const host = document.createElement('div');
    host.innerHTML = html;
    document.body.appendChild(host);
    const onRecoverableError = vi.fn();
    let hydrated: Root | undefined;
    await act(async () => {
      hydrated = hydrateRoot(host, createElement(ZerowoniChatWidget), {
        onRecoverableError,
      });
    });
    const found = host.querySelector('[data-testid="zerowoni-widget"]');
    await act(async () => hydrated?.unmount());
    host.remove();
    expect(onRecoverableError).not.toHaveBeenCalled();
    return { html, found };
  };

  it('BUG4-6 닫은 탭은 서버 화면에도 하이드레이션 뒤에도 캐릭터가 없다', async () => {
    window.sessionStorage.setItem(dismissedKey, '1');
    const { html, found } = await hydrate();
    expect(html).not.toContain('zerowoni-widget');
    expect(found).toBeNull();
  });

  it('BUG4-7 안 닫은 탭은 서버 화면에는 없고 하이드레이션 뒤에 나타난다', async () => {
    const { html, found } = await hydrate();
    expect(html).not.toContain('zerowoni-widget');
    expect(found).not.toBeNull();
  });

  it('BUG4-2 저장소가 막혀도 화면이 깨지지 않고 이번 화면에서는 닫힌다', async () => {
    const blocked = () => {
      throw new Error('blocked');
    };
    const get = vi
      .spyOn(Storage.prototype, 'getItem')
      .mockImplementation(blocked);
    const set = vi
      .spyOn(Storage.prototype, 'setItem')
      .mockImplementation(blocked);
    const remove = vi
      .spyOn(Storage.prototype, 'removeItem')
      .mockImplementation(blocked);
    try {
      await mount();
      expect(dock()).not.toBeNull();
      await click(dismissSelector);
      expect(dock()).toBeNull();
    } finally {
      get.mockRestore();
      set.mockRestore();
      remove.mockRestore();
    }
  });

  it('BUG4-8 저장소 객체 접근 자체가 던져도 화면이 깨지지 않고 닫힌다', async () => {
    const blocked = () => {
      throw new Error('SecurityError');
    };
    const session = vi
      .spyOn(window, 'sessionStorage', 'get')
      .mockImplementation(blocked);
    const local = vi
      .spyOn(window, 'localStorage', 'get')
      .mockImplementation(blocked);
    try {
      expect(() => window.sessionStorage).toThrow('SecurityError');
      await mount();
      expect(dock()).not.toBeNull();
      await click(dismissSelector);
      expect(dock()).toBeNull();
    } finally {
      session.mockRestore();
      local.mockRestore();
    }
  });
});
