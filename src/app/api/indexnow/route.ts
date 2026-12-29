import { readdir } from 'node:fs/promises';
import path from 'node:path';
import { collectSitemapResources } from '@/api/endpoints/seo/sitemap.server';
import {
  buildIndexNowPayload,
  findIndexNowKey,
  INDEXNOW_ENDPOINT,
  selectRecentUrls,
} from '@/features/seo/model/indexnow';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

// Vercel Cron(vercel.json)이 하루 한 번 부른다. 이 저장소에는 발행 시점의 서버 훅이
// 없다(글은 CMS, 게시물은 백엔드 API 에 바로 저장된다). 그래서 사이트맵에서 최근에
// 바뀐 주소를 골라 보낸다. 운영 배포가 아니면 아무것도 보내지 않는다.
export async function GET(request: Request) {
  if (process.env.VERCEL_ENV !== 'production') {
    return Response.json({ sent: 0, skipped: 'not-production' });
  }
  const secret = process.env.CRON_SECRET;
  // 비밀값이 없으면 아무도 부를 수 없다(fail-closed).
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    return Response.json({ error: 'unauthorized' }, { status: 401 });
  }

  const key = findIndexNowKey(
    await readdir(path.join(process.cwd(), 'public')),
  );
  if (!key) {
    console.error('[indexnow] public/ 에 키 파일이 없다');
    return Response.json({ error: 'key-missing' }, { status: 500 });
  }

  const urls = selectRecentUrls(await collectSitemapResources(), Date.now());
  if (urls.length === 0) return Response.json({ sent: 0 });

  const response = await fetch(INDEXNOW_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(buildIndexNowPayload(key, urls)),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) {
    console.error('[indexnow] 전송 실패', response.status);
    return Response.json(
      { error: 'indexnow-failed', status: response.status },
      { status: 502 },
    );
  }
  console.info(`[indexnow] ${urls.length}건 전송`);
  return Response.json({ sent: urls.length, status: response.status });
}
