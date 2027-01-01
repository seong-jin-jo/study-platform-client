import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getCommunitySeoDocumentInServer } from '@/api/endpoints/community/community-seo.server';
import { JsonLd } from '@/components/common/seo/json-ld';
import PublicSeoHead from '@/components/common/seo/public-seo-head';
import {
  normalizeCommunityBoardParam,
  normalizeCommunityPageParam,
} from '@/features/community/model/community-route';
import CommunityDetailPageClient from '@/features/community/ui/pages/community-detail-page-client';
import { createUrl, SEO_CONFIG } from '@/utils/seo';

interface CommunityDetailPageProps {
  params: Promise<{ postId: string }>;
  searchParams: Promise<{
    page?: string | string[];
    board?: string | string[];
  }>;
}

const parsePostId = (rawPostId: string) => {
  const normalizedPostId = Number(rawPostId);

  return Number.isInteger(normalizedPostId) && normalizedPostId > 0
    ? normalizedPostId
    : undefined;
};

// 공통 레이아웃의 공유 태그를 끈다. 켜 두면 사이트 기본 제목이 먼저 나와
// 카톡 미리보기가 어느 글이든 똑같이 뜬다. 공유 태그는 PublicSeoHead 가 낸다.
export const metadata: Metadata = {
  openGraph: null,
  twitter: { card: 'summary_large_image' },
};

export default async function CommunityDetailPage({
  params,
  searchParams,
}: CommunityDetailPageProps) {
  const { postId: rawPostId } = await params;
  const { page, board } = await searchParams;
  const normalizedPostId = parsePostId(rawPostId);

  if (!normalizedPostId) {
    notFound();
  }

  const seoDocument = await getCommunitySeoDocumentInServer(normalizedPostId);
  if (!seoDocument) notFound();
  const canonicalUrl = `https://www.zeroone.it.kr${seoDocument.canonicalPath}`;
  const structuredData = {
    '@context': 'https://schema.org',
    '@type':
      seoDocument.accessMode === 'FULL' ? 'DiscussionForumPosting' : 'WebPage',
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonicalUrl,
    },
    headline: seoDocument.title,
    description: seoDocument.publicSummaryText,
    datePublished: seoDocument.publishedAt,
    dateModified: seoDocument.updatedAt,
    isAccessibleForFree: seoDocument.accessMode === 'FULL',
    ...(seoDocument.accessMode === 'FULL'
      ? {
          text: seoDocument.publicBodyHtml.replace(/<[^>]+>/g, ' '),
          commentCount: seoDocument.commentCount,
        }
      : { abstract: seoDocument.publicSummaryText }),
    author: {
      '@type': 'Person',
      name: seoDocument.author.nickname,
      ...(seoDocument.author.canonicalPath
        ? {
            url: `https://www.zeroone.it.kr${seoDocument.author.canonicalPath}`,
          }
        : {}),
    },
  };

  return (
    <>
      <CommunityDetailPageClient
        postId={normalizedPostId}
        returnPage={normalizeCommunityPageParam(page)}
        returnBoard={normalizeCommunityBoardParam(board)}
        initialSeoPreview={{
          postId: seoDocument.postId,
          title: seoDocument.title,
          previewText: seoDocument.publicSummaryText,
          author: seoDocument.author,
          sourceRoom: seoDocument.sourceRoom,
          publishedAt: seoDocument.publishedAt,
          accessMode: seoDocument.accessMode,
          ...(seoDocument.accessMode === 'FULL'
            ? { publicBodyHtml: seoDocument.publicBodyHtml }
            : {}),
        }}
      />
      <JsonLd data={structuredData} />
      {/* head 로 올라가는 태그는 화면 내용 뒤에 둔다. 앞에 두면 Next 가 이동 뒤 스크롤을 건너뛴다. */}
      <PublicSeoHead
        title={`${seoDocument.title} | ZERO ONE IT`}
        description={seoDocument.publicSummaryText}
        canonical={canonicalUrl}
        ogType="article"
        image={createUrl(SEO_CONFIG.ogImage)}
        publishedTime={seoDocument.publishedAt}
        modifiedTime={seoDocument.updatedAt}
      />
    </>
  );
}
