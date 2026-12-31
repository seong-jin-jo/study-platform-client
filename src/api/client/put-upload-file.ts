import { axiosInstanceForMultipart } from './axios';

const isApiUploadUrl = (uploadUrl: string) => {
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (!apiBaseUrl) return false;

  try {
    return new URL(uploadUrl).origin === new URL(apiBaseUrl).origin;
  } catch {
    return false;
  }
};

const UPLOAD_ERROR_MESSAGE = '이미지 파일 업로드에 실패했습니다.';

const readUploadError = async (response: Response) => {
  const errorText = (await response.text()).trim();
  if (!errorText) return new Error(UPLOAD_ERROR_MESSAGE);

  try {
    const message = (JSON.parse(errorText) as { message?: unknown } | null)
      ?.message;

    return new Error(
      typeof message === 'string' ? message : UPLOAD_ERROR_MESSAGE,
      { cause: errorText },
    );
  } catch {
    return new Error(errorText);
  }
};

/**
 * 업로드 티켓이 준 주소로 파일을 올린다. 우리 API 주소면 로그인 토큰이 있어야 하고
 * (`/api/v1/files/**` 는 인증 필수), 외부 저장소의 서명 주소에는 토큰을 붙이면 안 된다.
 */
export const putUploadFile = async (uploadUrl: string, file: File) => {
  const formData = new FormData();
  formData.append('file', file);

  if (isApiUploadUrl(uploadUrl)) {
    await axiosInstanceForMultipart.put(uploadUrl, formData);

    return;
  }

  const response = await fetch(uploadUrl, { method: 'PUT', body: formData });
  if (!response.ok) {
    throw await readUploadError(response);
  }
};
