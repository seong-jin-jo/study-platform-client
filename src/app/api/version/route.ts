import {
  APP_BUILD_METADATA,
  createAppIdentityHeaders,
} from '@/lib/app-build-metadata';

const RELEASE_PATTERN = /^0\.10\.\d+$/;
const COMMIT_PATTERN = /^[0-9a-f]{7,40}$/i;

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/**
 * 두 가지 신원 계약을 함께 지킨다(0.10.14 병합).
 * - 스테이징(client-deploy-dev)은 빌드 입력 RELEASE_VERSION·GIT_COMMIT_SHA 를 준다.
 *   하나라도 있으면 둘 다 형식이 맞아야 하고, 아니면 503 으로 닫는다. 응답은 release·commit 만.
 * - 운영 이미지는 APP_RELEASE 등 build-arg(NEXT_PUBLIC_APP_*)로 신원을 받는다.
 *   위 입력이 없으면 APP_BUILD_METADATA 전체와 X-App-* 헤더를 돌려준다.
 */
export function GET() {
  const release = process.env.RELEASE_VERSION?.trim();
  const commit = process.env.GIT_COMMIT_SHA?.trim();

  if (release || commit) {
    if (
      !release ||
      !RELEASE_PATTERN.test(release) ||
      !commit ||
      !COMMIT_PATTERN.test(commit)
    ) {
      return Response.json(
        { error: 'release metadata unavailable' },
        {
          status: 503,
          headers: { 'Cache-Control': 'no-store' },
        },
      );
    }

    return Response.json(
      { release, commit },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  }

  return Response.json(APP_BUILD_METADATA, {
    headers: {
      ...createAppIdentityHeaders(),
      'Cache-Control': 'no-store',
    },
  });
}
