import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fitArticleDescription } from '@/utils/seo-length';

vi.mock('server-only', () => ({}));

const getArticleForSeo = vi.fn();

vi.mock('@/api/endpoints/seo/insight-seo.server', () => ({
  getArticleForSeo: (slug: string) => getArticleForSeo(slug),
}));
vi.mock('@/api/product/article-access', () => ({
  ArticleAccessError: class ArticleAccessError extends Error {},
  fetchPublicArticleBodyByDocumentId: vi.fn(),
  resolveArticleAccess: vi.fn(),
}));
vi.mock('@/app/(service)/insights/ui/blog-detail-page', () => ({
  default: () => null,
}));
vi.mock('@/app/(service)/insights/ui/gated-article-client', () => ({
  default: () => null,
}));
vi.mock('@/components/common/seo/json-ld', () => ({ JsonLd: () => null }));
vi.mock('@/components/insights/insight-core-event-trackers', () => ({
  ArticleViewTracker: () => null,
}));

import { generateMetadata } from './page';

const document = (overrides: Record<string, unknown> = {}) => ({
  resourceType: 'ARTICLE',
  documentId: 'doc-1',
  canonicalPath: '/insights/index-made-query-slower',
  title: '인덱스를 걸었는데 왜 더 느려졌나',
  publicSummary: '인덱스가 항상 빠른 것은 아니다.',
  coverUrl: 'https://cdn.zeroone.it.kr/covers/index.png',
  author: { name: 'ZERO-ONE 편집팀', canonicalPath: null },
  updatedAt: '2026-08-30T00:00:00Z',
  isAccessibleForFree: true,
  bodyAccess: 'PUBLIC_FIRST_ARTICLE',
  island: { id: 1, slug: 'database', name: '데이터베이스 섬' },
  ...overrides,
});

describe('공개 글 상세 SEO metadata', () => {
  beforeEach(() => {
    getArticleForSeo.mockReset();
  });

  it('og 세트가 사이트 공통값이 아니라 그 글의 값이다', async () => {
    getArticleForSeo.mockResolvedValue(document());

    const metadata = await generateMetadata({
      params: Promise.resolve({ id: 'index-made-query-slower' }),
    });

    expect(metadata.title).toBe(
      '인덱스를 걸었는데 왜 더 느려졌나 | ZERO ONE IT',
    );
    expect(metadata.alternates?.canonical).toBe(
      'https://www.zeroone.it.kr/insights/index-made-query-slower',
    );
    expect(metadata.openGraph).toMatchObject({
      type: 'article',
      title: metadata.title,
      description: fitArticleDescription('인덱스가 항상 빠른 것은 아니다.'),
      url: 'https://www.zeroone.it.kr/insights/index-made-query-slower',
      images: ['https://cdn.zeroone.it.kr/covers/index.png'],
    });
  });

  it('두 글의 og 가 서로 다르다', async () => {
    getArticleForSeo.mockResolvedValue(document());
    const first = await generateMetadata({
      params: Promise.resolve({ id: 'index-made-query-slower' }),
    });

    getArticleForSeo.mockResolvedValue(
      document({
        documentId: 'doc-2',
        canonicalPath: '/insights/why-n-plus-one-hurts',
        title: 'N+1 이 왜 아픈가',
        publicSummary: '한 번의 조회가 백 번이 되는 이유.',
        coverUrl: null,
      }),
    );
    const second = await generateMetadata({
      params: Promise.resolve({ id: 'why-n-plus-one-hurts' }),
    });

    expect(second.title).not.toBe(first.title);
    expect(second.openGraph?.description).not.toBe(
      first.openGraph?.description,
    );
    expect(second.openGraph?.url).not.toBe(first.openGraph?.url);
  });

  it('표지가 없으면 사이트 기본 이미지로 떨어진다', async () => {
    // 글별로 가르려다 미리보기 이미지를 잃으면 개선이 아니다.
    // TC-S8-REG-003 이 공개 상세에 og:image 가 있을 것을 요구한다.
    getArticleForSeo.mockResolvedValue(document({ coverUrl: null }));

    const metadata = await generateMetadata({
      params: Promise.resolve({ id: 'index-made-query-slower' }),
    });

    expect(metadata.openGraph).toMatchObject({
      images: ['https://www.zeroone.it.kr/images/og-image.png'],
    });
    expect(metadata.twitter).toMatchObject({
      images: ['https://www.zeroone.it.kr/images/og-image.png'],
    });
  });
});
