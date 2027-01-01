import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ trackShare: vi.fn(), showToast: vi.fn() }));
vi.mock('@/utils/share-tracking', () => ({ trackShare: mocks.trackShare }));
vi.mock('@/stores/use-toast-store', () => ({
  useToastStore: { getState: () => ({ showToast: mocks.showToast }) },
}));

import { shareLink, toCanonicalShareUrl } from './share-link';

const URL_448 = 'https://www.zeroone.it.kr/community/448';
const run = () =>
  shareLink({
    surface: 'community_post',
    path: '/community/448?utm_source=x&returnPage=2#c1',
    title: '제목',
  });

describe('게시물 공유', () => {
  beforeEach(() => {
    mocks.trackShare.mockReset();
    mocks.showToast.mockReset();
    vi.stubGlobal('document', { title: '문서 제목' });
    vi.stubGlobal('window', { location: { pathname: '/news/48' } });
  });

  it('정규 주소는 운영 도메인이고 쿼리와 해시가 없다', () => {
    expect(toCanonicalShareUrl('/community/448?a=1#b')).toBe(URL_448);
  });

  it('시스템 공유창이 있으면 제목과 정규 주소로 부른다', async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    const writeText = vi.fn();
    vi.stubGlobal('navigator', { share, clipboard: { writeText } });
    await run();
    expect(share).toHaveBeenCalledWith({ title: '제목', url: URL_448 });
    expect(writeText).not.toHaveBeenCalled();
    expect(mocks.trackShare).toHaveBeenCalledWith(
      'community_post',
      'system_share',
    );
  });

  it('공유창을 닫으면 복사하지 않는다', async () => {
    const writeText = vi.fn();
    vi.stubGlobal('navigator', {
      share: vi.fn().mockRejectedValue(new DOMException('x', 'AbortError')),
      clipboard: { writeText },
    });
    await run();
    expect(writeText).not.toHaveBeenCalled();
    expect(mocks.showToast).not.toHaveBeenCalled();
    expect(mocks.trackShare).toHaveBeenCalledWith('community_post', 'canceled');
  });

  it.each([
    ['공유창이 없으면', () => undefined],
    ['공유창이 실패하면', () => vi.fn().mockRejectedValue(new Error('no'))],
  ])('%s 링크를 복사하고 알린다', async (_name, makeShare) => {
    const share = makeShare();
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { share, clipboard: { writeText } });
    await run();
    expect(writeText).toHaveBeenCalledWith(URL_448);
    expect(mocks.showToast).toHaveBeenCalledWith(
      '링크를 복사했어요',
      'success',
    );
    expect(mocks.trackShare).toHaveBeenCalledWith(
      'community_post',
      'clipboard',
    );
  });

  it('복사도 안 되면 실패를 알린다', async () => {
    vi.stubGlobal('navigator', {
      clipboard: { writeText: vi.fn().mockRejectedValue(new Error('no')) },
    });
    await run();
    expect(mocks.showToast).toHaveBeenCalledWith(
      '링크를 복사하지 못했어요',
      'error',
    );
    expect(mocks.trackShare).toHaveBeenCalledWith('community_post', 'failed');
  });

  it('복사가 3초 안에 안 끝나면 실패를 알린다', async () => {
    vi.useFakeTimers();
    vi.stubGlobal('navigator', {
      clipboard: { writeText: vi.fn(() => new Promise<void>(() => {})) },
    });
    const done = run();
    await vi.advanceTimersByTimeAsync(2999);
    expect(mocks.showToast).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    await done;
    expect(mocks.showToast).toHaveBeenCalledWith(
      '링크를 복사하지 못했어요',
      'error',
    );
    expect(mocks.trackShare).toHaveBeenCalledWith('community_post', 'failed');
    vi.useRealTimers();
  });

  it('경로를 안 주면 지금 경로, 제목을 안 주면 문서 제목을 쓴다', async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { share });
    await shareLink({ surface: 'news_detail' });
    expect(share).toHaveBeenCalledWith({
      title: '문서 제목',
      url: 'https://www.zeroone.it.kr/news/48',
    });
  });
});
