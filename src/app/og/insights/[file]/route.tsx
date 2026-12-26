import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { getArticleForSeo } from '@/api/endpoints/seo/insight-seo.server';
import { getInsightArticleMeta } from '@/api/product/article-access';
import { resolveInsightCategory } from '@/components/insights/insight-categories';

// 글별 공유 카드 1200x630. 주소는 /og/insights/{slug}.png 다. 확장자가 있어
// 로그인 미들웨어를 거치지 않는다(공유 미리보기 로봇은 로그인하지 않는다).
export const dynamic = 'force-dynamic';

const SIZE = { width: 1200, height: 630 };
const EXTENSION = '.png';

const loadFont = () =>
  readFile(join(process.cwd(), 'public/fonts/Pretendard-Bold.subset.woff'));

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  const { file } = await params;
  if (!file.endsWith(EXTENSION)) return new Response(null, { status: 404 });
  const slug = decodeURIComponent(file.slice(0, -EXTENSION.length));
  const [document, meta, font] = await Promise.all([
    getArticleForSeo(slug),
    getInsightArticleMeta()
      .then((all) => all.get(slug))
      .catch(() => undefined),
    loadFont(),
  ]);
  if (!document) return new Response(null, { status: 404 });

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 80,
        background: '#181d27',
        color: '#ffffff',
        fontFamily: 'Pretendard',
      }}
    >
      <div style={{ display: 'flex', fontSize: 40, color: '#ff9fb4' }}>
        {resolveInsightCategory(meta?.categorySlug).label}
      </div>
      <div
        style={{
          display: 'block',
          fontSize: 64,
          lineHeight: 1.35,
          wordBreak: 'keep-all',
          lineClamp: 3,
        }}
      >
        {document.title}
      </div>
      <div style={{ display: 'flex', fontSize: 34, opacity: 0.75 }}>
        ZERO ONE IT
      </div>
    </div>,
    {
      ...SIZE,
      fonts: [{ name: 'Pretendard', data: font, weight: 700 }],
      // 기본값은 1년 불변이다. 제목이나 갈래를 고치면 따라가야 한다.
      headers: { 'Cache-Control': 'public, max-age=3600' },
    },
  );
}
