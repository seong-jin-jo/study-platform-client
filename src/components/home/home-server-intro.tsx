import { unstable_cache } from 'next/cache';
import Link from 'next/link';
import { Suspense } from 'react';
import {
  getInsightMapForSeo,
  getInsightSitemapResourcesInServer,
} from '@/api/endpoints/seo/insight-seo.server';
import { listInsightArticles } from '@/components/insights/article-list';

// 검색·답변 봇은 스크립트를 실행하지 않아 홈 본문이 로딩 문구뿐이었다.
// 그래서 소개 문단과 최신 글 링크를 서버에서 그린다. 배치는 피드 아래다.
const ARTICLE_COUNT = 3;
const LOAD_TIMEOUT_MS = 5000;
const CACHE_SECONDS = 60;

// 글 수정일 조회는 캐시가 없는 요청이라, 홈 요청마다 백엔드를 부르지 않게 묶어 둔다.
const getLatestArticles = unstable_cache(
  async () => {
    const [islands, dates] = await Promise.all([
      getInsightMapForSeo(),
      getInsightSitemapResourcesInServer({ types: 'ARTICLE' }).catch(() => []),
    ]);
    return listInsightArticles(islands, dates).slice(0, ARTICLE_COUNT);
  },
  ['home-server-intro-latest-articles'],
  { revalidate: CACHE_SECONDS },
);

const loadLatestArticles = async () => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      getLatestArticles(),
      new Promise<never>((_resolve, reject) => {
        timer = setTimeout(() => reject(new Error('timeout')), LOAD_TIMEOUT_MS);
      }),
    ]);
  } catch (error) {
    // 글 목록이 실패해도 홈과 소개 문단은 나가야 한다.
    console.error('[home-intro] 최신 글 조회 실패', error);
    return [];
  } finally {
    clearTimeout(timer);
  }
};

// 목록이 늦게 와도 아래가 밀리지 않게, 기다리는 자리와 목록의 높이를 같게 고정한다.
const LIST_CLASS = 'divide-y divide-gray-100 border-t border-gray-100';
const ROW_CLASS = 'flex h-750 items-center';

function LatestArticlesPlaceholder() {
  return (
    <ul aria-hidden className={LIST_CLASS}>
      {Array.from({ length: ARTICLE_COUNT }, (_, index) => (
        <li key={index} className={ROW_CLASS} />
      ))}
    </ul>
  );
}

const LINK_CLASS =
  'font-designer-15b inline-flex min-h-550 items-center text-rose-700 underline underline-offset-4';

// 글 목록은 API 를 기다리므로 따로 흘려 보낸다. 홈의 첫 응답은 늦어지지 않는다.
export async function HomeLatestArticles() {
  const articles = await loadLatestArticles();
  if (articles.length === 0) return null;

  return (
    <ul className={LIST_CLASS}>
      {articles.map((article) => (
        <li key={article.documentId} className={ROW_CLASS}>
          <Link
            href={`/insights/${article.slug}`}
            className="font-designer-15r flex h-full w-full items-center text-gray-900 hover:text-rose-700"
          >
            <span className="line-clamp-2">{article.title}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function HomeServerIntro() {
  return (
    <section
      data-testid="home-server-intro"
      aria-labelledby="home-intro-title"
      className="bg-gray-100 px-200 py-200"
    >
      <div className="mx-auto flex w-full max-w-16000 flex-col gap-100 break-keep rounded-200 border border-gray-200 bg-white p-250">
        <h2 id="home-intro-title" className="font-designer-18b text-gray-900">
          제로원: 클로드 코드 1:1 챌린지와 바이브코딩 공부방
        </h2>
        <p className="font-designer-15r text-gray-700">
          개발자가 아닌 사람이 AI로 서비스를 만들다 막힌 자리를 함께 푸는
          곳입니다. 클로드 코드 1:1 챌린지에서는 6주 동안 매주 결과물을 하나씩
          남기고, 왜 그렇게 만들었는지 1:1로 설명을 확인받습니다. 커뮤니티에는
          같은 지점에서 막힌 사람들의 질문과 답이 쌓입니다.
        </p>
        <p className="flex flex-wrap gap-x-300">
          <Link href="/class/claude-code-challenge" className={LINK_CLASS}>
            클로드 코드 1:1 챌린지 보기
          </Link>
          <Link href="/community" className={LINK_CLASS}>
            커뮤니티 둘러보기
          </Link>
        </p>
        <Suspense fallback={<LatestArticlesPlaceholder />}>
          <HomeLatestArticles />
        </Suspense>
      </div>
    </section>
  );
}
