// @vitest-environment jsdom

import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { describe, expect, it, vi } from 'vitest';
import { NewsSnsEmbed } from '@/components/news/news-sns-embed';
import type { NewsSnsPost } from '@/types/news/home-news';

const post: NewsSnsPost = {
  platform: 'X',
  handle: 'alice',
  displayName: '앨리스',
  avatarUrl: '',
  text: '원문 글',
  postUrl: 'https://x.com/alice/status/77',
  postedAt: '2026-12-21T01:00:00Z',
  imageUrl: '',
  likeCount: 0,
  repostCount: 0,
  replyCount: 0,
};

let root: Root;
let host: HTMLDivElement;
const heights = new WeakMap<Element, number>();

const cardCount = () =>
  host.querySelectorAll('[data-testid="news-sns-fallback-card"]').length;

function addIframe(height: number) {
  const frame = document.createElement('iframe');
  heights.set(frame, height);
  host.querySelector('[data-embedded]')?.appendChild(frame);
  return frame;
}

const tick = async (ms: number) => {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
};

function mount() {
  vi.useFakeTimers();
  (
    globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }
  ).IS_REACT_ACT_ENVIRONMENT = true;
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(
    function (this: Element) {
      const height = heights.get(this) ?? 0;
      return { height, width: height ? 500 : 0 } as DOMRect;
    },
  );
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => {
    root.render(createElement(NewsSnsEmbed, { post, summary: '' }));
  });
}

function unmount() {
  act(() => root.unmount());
  host.remove();
  vi.useRealTimers();
}

// 공용 setup 이 매 테스트 뒤에 window·document 를 지우므로 한 테스트 안에서 차례로 확인한다.
describe('NewsSnsEmbed 성공·실패·지연', () => {
  it('TC-SNS-E3~E6 지연·실패(0×0)·성공(높이)·삭제 뒤 복귀: 성공 신호 전에는 우리 카드가 남는다', async () => {
    // E3 지연: 임베드가 아직 안 그려졌다(iframe 없음).
    mount();
    await tick(3000);
    expect(cardCount()).toBe(1);

    // E4 실패: iframe 이 생겨도 0×0 이면 카드를 지우지 않는다(10초가 지나도).
    const hidden = addIframe(0);
    await tick(11_000);
    expect(cardCount()).toBe(1);
    expect(host.querySelector('[data-embedded="true"]')).toBeNull();

    // E5 성공: 같은 iframe 에 높이가 생기면 카드를 지우고 임베드를 보인다(관찰자만 남은 뒤에도).
    heights.set(hidden, 320);
    hidden.setAttribute('style', 'height: 320px');
    await tick(1000);
    expect(cardCount()).toBe(0);
    expect(host.querySelector('[data-embedded="true"]')).not.toBeNull();

    // E6 복귀: 그려진 뒤 iframe 이 사라지면(삭제된 글) 카드가 돌아온다.
    hidden.remove();
    await tick(1000);
    expect(cardCount()).toBe(1);
    unmount();
  });
});
