import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ put: vi.fn() }));

vi.mock('./axios', () => ({
  axiosInstanceForMultipart: { put: mocks.put },
}));

import { putUploadFile } from './put-upload-file';

const file = new File(['x'], 'a.png', { type: 'image/png' });

beforeEach(() => {
  vi.stubEnv('NEXT_PUBLIC_API_BASE_URL', 'https://api.example.test');
  mocks.put.mockReset();
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('업로드 주소로 파일 올리기', () => {
  it('BUG2-1 우리 API 주소는 토큰을 붙이는 클라이언트로 올린다', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const url = 'https://api.example.test/api/v1/files/images/a.png?k=1';

    await putUploadFile(url, file);

    expect(mocks.put).toHaveBeenCalledWith(url, expect.any(FormData));
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('BUG2-2 외부 저장소 주소에는 토큰을 보내지 않는다', async () => {
    const fetchMock = vi.fn(async () => new Response(null, { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);

    await putUploadFile('https://bucket.example.com/a.png?sig=1', file);

    expect(fetchMock).toHaveBeenCalledOnce();
    expect(mocks.put).not.toHaveBeenCalled();
  });

  it('BUG2-3 외부 저장소의 JSON 오류는 message 를 담은 Error 로 던진다', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response('{"message":"용량을 넘었습니다."}', { status: 413 }),
      ),
    );

    await expect(
      putUploadFile('https://bucket.example.com/a.png?sig=1', file),
    ).rejects.toThrow(new Error('용량을 넘었습니다.'));
  });
});
