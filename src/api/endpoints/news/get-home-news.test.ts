import { isAxiosError } from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axiosInstance } from '@/api/client/axios';
import { getHomeNews } from '@/api/endpoints/news/get-home-news';

vi.mock('axios', async (importOriginal) => {
  const actual = await importOriginal<typeof import('axios')>();
  return { ...actual, isAxiosError: vi.fn() };
});

vi.mock('@/api/client/axios', () => ({
  axiosInstance: { get: vi.fn() },
}));

const mockedGet = vi.mocked(axiosInstance.get);
const mockedIsAxiosError = vi.mocked(isAxiosError);

describe('getHomeNews', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('TC-WEB-06 정상: BaseResponse의 content를 화면 계약으로 반환한다', async () => {
    const content = {
      enabled: true,
      bundles: [],
      more: { items: [], remaining: 0 },
    };
    mockedGet.mockResolvedValue({ data: { content } });

    await expect(getHomeNews()).resolves.toEqual({
      available: true,
      content,
    });
    expect(mockedGet).toHaveBeenCalledWith('home/news');
  });

  it('TC-WEB-07 거절: API가 404면 오류 칸 대신 기능 미제공으로 숨긴다', async () => {
    const error = { response: { status: 404 } };
    mockedGet.mockRejectedValue(error);
    mockedIsAxiosError.mockReturnValue(true);

    await expect(getHomeNews()).resolves.toEqual({ available: false });
  });

  it('TC-WEB-08 거절: 서버 500은 숨기지 않고 호출자에게 전달한다', async () => {
    const error = { response: { status: 500 } };
    mockedGet.mockRejectedValue(error);
    mockedIsAxiosError.mockReturnValue(true);

    await expect(getHomeNews()).rejects.toBe(error);
  });
});
