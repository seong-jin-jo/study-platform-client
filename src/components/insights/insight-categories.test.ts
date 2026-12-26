import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next/link', () => ({
  default: ({ children, ...props }: Record<string, unknown>) =>
    createElement('a', props, children as never),
}));
vi.mock('@/components/common/ad-slot', () => ({ default: () => null }));

const { loadInsightEntries } = vi.hoisted(() => ({
  loadInsightEntries: vi.fn(),
}));
vi.mock('@/components/insights/insight-listing.server', () => ({
  loadInsightEntries,
}));

import {
  buildArticleContext,
  type InsightCategorySlug,
  type InsightEntry,
  parseInsightSource,
  resolveInsightCategory,
} from './insight-categories';
import { InsightListingScreen } from './insight-listing-screen';

const { generateMetadata } = await import(
  '@/app/(public-seo)/(service-shell)/insights/category/[slug]/page'
);

const entry = (
  slug: string,
  category: InsightCategorySlug,
  day: number,
): InsightEntry => ({
  documentId: `doc-${slug}`,
  slug,
  title: `${slug} 제목`,
  summary: '요약',
  coverUrl: null,
  topic: '주제',
  updatedAt: `2026-12-${day}T00:00:00+09:00`,
  publishedAt: `2026-12-${day}T00:00:00+09:00`,
  viewCount: day,
  helpfulCount: 0,
  category,
});

const records = [
  entry('r3', 'record', 24),
  entry('r2', 'record', 23),
  entry('r1', 'record', 20),
];

const screen = (category?: InsightCategorySlug, entries = records) =>
  renderToStaticMarkup(
    createElement(InsightListingScreen, {
      category: category ? resolveInsightCategory(category) : undefined,
      entries,
    }),
  );

describe('인사이트 갈래 분류', () => {
  it('CMS 값이 없거나 모르는 값이면 기록이다', () => {
    expect(resolveInsightCategory(undefined).slug).toBe('record');
    expect(resolveInsightCategory('patch-note').slug).toBe('record');
    expect(resolveInsightCategory('column').slug).toBe('column');
  });

  it('원문 인용 블록만 원문으로 읽는다', () => {
    expect(
      parseInsightSource([
        {
          __component: 'shared.quote',
          title: '원문 · 요즘IT',
          body: '원문 제목\nhttps://example.com/a',
        },
      ]),
    ).toEqual({
      outlet: '요즘IT',
      title: '원문 제목',
      url: 'https://example.com/a',
    });
    expect(
      parseInsightSource([
        { __component: 'shared.quote', title: '한마디', body: '인용' },
      ]),
    ).toBeUndefined();
  });

  it('다음 글은 같은 갈래 바로 뒤 글, 최신 글이면 바로 앞 글이다', () => {
    const all = [...records, entry('c1', 'column', 25)];
    const next = (slug: string) =>
      buildArticleContext(all, slug, undefined).next?.slug;

    expect(next('r2')).toBe('r3');
    expect(next('r3')).toBe('r2');
    expect(
      buildArticleContext(all, 'r2', undefined).others.map((item) => item.slug),
    ).toEqual(['c1']);
  });

  it('갈래에 글이 하나뿐이면 다음 글이 없다', () => {
    const context = buildArticleContext(
      [entry('c1', 'column', 25), ...records],
      'c1',
      { categorySlug: 'column', publishedAt: null },
    );

    expect(context.next).toBeUndefined();
    expect(context.sameCount).toBe(1);
  });
});

describe('인사이트 갈래 탭과 목록 화면', () => {
  it('전체 목록에 갈래 탭 네 개와 글 수가 보인다', () => {
    const markup = screen();

    expect(markup).toContain('href="/insights/category/record"');
    expect(markup).toContain('href="/insights/category/column"');
    expect(markup).toContain('href="/insights/category/news-note"');
    expect(markup.match(/data-testid="insight-article-item"/g)).toHaveLength(3);
  });

  it('빈 갈래는 안내와 기록 최근 글 두 편을 보여 준다', () => {
    const markup = screen('column');

    expect(markup).toContain('아직 칼럼 글이 없어요');
    expect(markup).toContain('기록 최근 글');
    expect(markup.match(/data-testid="insight-article-item"/g)).toHaveLength(2);
  });

  it('10편이 넘으면 더 보기를 내고 모든 글 주소는 문서에 남긴다', () => {
    const many = Array.from({ length: 12 }, (_, index) =>
      entry(`m${index}`, 'record', 10 + index),
    );
    const markup = screen(undefined, many);

    expect(markup).toContain('더 보기');
    expect(markup.match(/data-testid="insight-article-item"/g)).toHaveLength(
      12,
    );
  });
});

describe('갈래 페이지 metadata', () => {
  const metadataOf = (slug: string) =>
    generateMetadata({ params: Promise.resolve({ slug }) });

  it('빈 갈래는 noindex, 글이 있으면 색인하고 canonical 은 자기 주소다', async () => {
    loadInsightEntries.mockResolvedValue(records);

    const empty = await metadataOf('column');
    const filled = await metadataOf('record');

    expect(empty.robots).toEqual({ index: false, follow: true });
    expect(filled.robots).toEqual({ index: true, follow: true });
    expect(filled.alternates?.canonical).toBe(
      'https://www.zeroone.it.kr/insights/category/record',
    );
    expect(filled.title).toBe('기록 · ZERO ONE IT');
  });
});
