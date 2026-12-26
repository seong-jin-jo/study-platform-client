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
import { BreadcrumbList, JsonLd } from '@/components/common/seo/json-ld';
import { buildArticleContext } from '@/components/insights/insight-categories';
import { ArticleViewTracker } from '@/components/insights/insight-core-event-trackers';
import { loadContinuationEntries } from '@/components/insights/insight-listing.server';
import {
  buildArticleMetadata,
  buildArticleSchema,
  firstParagraph,
  loadArticleMeta,
} from './insight-article-seo';
import {
  accessSnapshotMatches as isAccessSnapshotMatching,
  mayRenderPublicBody,
} from './insight-ssr-access';

const getDocument = async (slug: string) => {
  const document = await getArticleForSeo(slug);
  if (!document) notFound();
  return document;
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const [document, meta] = await Promise.all([
    getDocument(id),
    loadArticleMeta(id),
  ]);
  // CMS 요약이 비면 공개 글에 한해 본문 첫 문단으로 설명을 채운다.
  const summary =
    document.publicSummary ||
    (document.isAccessibleForFree
      ? await fetchPublicArticleBodyByDocumentId(document.documentId)
          .then((body) => firstParagraph(body?.blocks))
          .catch(() => '')
      : '');
  return buildArticleMetadata(document, meta, summary);
}

export default async function InsightArticlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  // 갈래·이어 읽기는 곁가지다. 본문 조회와 나란히 시작하고 늦으면 버린다.
  const sidePromise = Promise.all([
    loadArticleMeta(id),
    loadContinuationEntries(),
  ]);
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
  const [meta, entries] = await sidePromise;
  const context = buildArticleContext(entries, id, meta);
  const { schema, breadcrumbs } = buildArticleSchema(
    document,
    meta,
    livePublicFree && accessSnapshotMatches,
    document.publicSummary || firstParagraph(publicBody?.blocks),
  );
  const content =
    publicBodyAllowed && accessSnapshotMatches && publicBody ? (
      <BlogDetailPage
        article={publicBody}
        accessMeta={teaser}
        authDegraded={false}
        context={context}
      />
    ) : (
      <GatedArticleClient teaser={teaser} context={context} />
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
      <BreadcrumbList items={breadcrumbs} />
    </>
  );
}
