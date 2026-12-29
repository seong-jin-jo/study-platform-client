import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getArticleForSeo } from '@/api/endpoints/seo/insight-seo.server';
import {
  ArticleAccessError,
  fetchPublicArticleBodyByDocumentId,
  resolveArticleAccess,
} from '@/api/product/article-access';
import BlogDetailPage from '@/app/(service)/insights/ui/blog-detail-page';
import GatedArticleClient from '@/app/(service)/insights/ui/gated-article-client';
import { JsonLd } from '@/components/common/seo/json-ld';
import { ArticleViewTracker } from '@/components/insights/insight-core-event-trackers';
import { fitArticleDescription, fitArticleTitle } from '@/utils/seo-length';
import {
  accessSnapshotMatches as isAccessSnapshotMatching,
  mayRenderPublicBody,
} from './insight-ssr-access';

const SITE_ORIGIN = 'https://www.zeroone.it.kr';
// 표지 없는 글의 og:image 대체값. 값은 src/app/layout.tsx 의 사이트 공통 og 와 같다.
// 아래 generateMetadata 가 openGraph 를 통째로 덮어쓰므로, 이 대체값이 없으면
// 표지 없는 글은 미리보기 이미지 자체가 사라진다. 글별로 가르려다 이미지를
// 잃는 것은 개선이 아니다(TC-S8-REG-003 이 이 자리를 지킨다).
const FALLBACK_OG_IMAGE = `${SITE_ORIGIN}/images/og-image.png`;

const getDocument = async (slug: string) => {
  const document = await getArticleForSeo(slug);
  if (!document) notFound();
  return document;
};

// 공유 미리보기가 어느 글이든 똑같이 뜨던 것을 글 단위로 가른다.
//
// 원인은 두 겹이었다. 루트 layout 의 metadata.openGraph 가 사이트 공통 og 세트를
// head 에 먼저 넣고, 글 페이지는 본문에서 PublicSeoHead 로 같은 property 를 한 번
// 더 넣었다. 같은 property 가 두 벌이면 크롤러는 앞의 것을 읽으므로 사이트 공통
// 값이 이겼다. Next 의 metadata 는 layout 을 page 가 덮어쓰므로, 이 라우트를
// generateMetadata 로 옮기면 중복 없이 글 값 하나만 남는다.
//
// getArticleForSeo 는 react cache 로 감싸져 있어 generateMetadata 와 페이지 본문이
// 같은 요청에서 백엔드를 두 번 치지 않는다.
export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const document = await getDocument(id);
  const title = fitArticleTitle(document.title);
  const description = fitArticleDescription(document.publicSummary);
  const url = `${SITE_ORIGIN}${document.canonicalPath}`;
  const images = [document.coverUrl ?? FALLBACK_OG_IMAGE];

  return {
    title,
    description,
    alternates: { canonical: url },
    robots: { index: true, follow: true },
    openGraph: {
      type: 'article',
      locale: 'ko_KR',
      siteName: 'ZERO ONE IT',
      title,
      description,
      url,
      modifiedTime: document.updatedAt,
      images,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images,
    },
  };
}

export default async function InsightArticlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  // 없는 글이면 접근 조회가 404 를 예외로 던진다. 그대로 두면 페이지가 500 이 된다
  // (같은 조건에서 개척지·화두·커뮤니티글·질문·방·프로필은 모두 404 를 낸다.
  //  이 경로만 500 이었다). 크롤러에게 500 은 "우리 잘못"이라 재방문 대상이 되고,
  //  404 는 "그 주소는 없다"라 정확한 신호다. 404 로 맞춘다.
  const [document, publicAccess] = await Promise.all([
    getDocument(id),
    resolveArticleAccess(id).catch((error) => {
      if (error instanceof ArticleAccessError && error.status === 404) {
        notFound();
      }
      throw error;
    }),
  ]);
  const teaser =
    publicAccess.state === 'LOCKED' ? publicAccess.teaser : publicAccess.meta;
  if (teaser.documentId !== document.documentId) notFound();
  const livePublicFree = publicAccess.state === 'FREE';
  const accessSnapshotMatches = isAccessSnapshotMatching(
    document.isAccessibleForFree,
    publicAccess.state,
  );
  const publicBodyAllowed = mayRenderPublicBody(
    document.isAccessibleForFree,
    publicAccess.state,
  );
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: document.title,
    description: document.publicSummary,
    abstract: document.publicSummary,
    url: `${SITE_ORIGIN}${document.canonicalPath}`,
    dateModified: document.updatedAt,
    isAccessibleForFree: livePublicFree && accessSnapshotMatches,
    ...(document.coverUrl ? { image: document.coverUrl } : {}),
    author: {
      '@type': document.author.canonicalPath ? 'Person' : 'Organization',
      name: document.author.name,
      ...(document.author.canonicalPath
        ? { url: `${SITE_ORIGIN}${document.author.canonicalPath}` }
        : {}),
    },
  };

  // CMS 실패와 blocks 0은 정상 본문이 아니다. 200 으로 빈 화면을 주지 않고 오류로 올려
  // ingress 가 no-store·noindex 503 으로 매핑하게 한다.
  // blocks 는 계약상 optional 이므로 미정의와 0건을 같은 degraded 로 판정한다.
  const publicBody =
    publicBodyAllowed && accessSnapshotMatches
      ? await fetchPublicArticleBodyByDocumentId(document.documentId)
      : null;
  if (publicBody && (publicBody.blocks?.length ?? 0) === 0) {
    throw new Error(`CMS article has no public blocks: ${document.documentId}`);
  }
  const content =
    publicBodyAllowed && accessSnapshotMatches && publicBody ? (
      <BlogDetailPage
        article={publicBody}
        accessMeta={teaser}
        authDegraded={false}
      />
    ) : (
      <GatedArticleClient teaser={teaser} />
    );

  return (
    <>
      <ArticleViewTracker
        accessState={
          livePublicFree && accessSnapshotMatches ? 'FREE' : 'LOCKED'
        }
        articleSlug={document.canonicalPath.replace('/insights/', '')}
        islandSlug={document.island.slug}
      />
      {/* title·description·canonical·og 는 위 generateMetadata 가 낸다.
          여기서 PublicSeoHead 를 또 넣으면 같은 property 가 두 벌이 되어
          루트 layout 의 사이트 공통 og 가 앞자리를 그대로 가져간다. */}
      {content}
      <JsonLd data={schema} />
    </>
  );
}
