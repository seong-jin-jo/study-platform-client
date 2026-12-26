import 'server-only';

import { cache } from 'react';
import {
  type InsightSource,
  parseInsightSource,
} from '@/components/insights/insight-categories';
import {
  type StrapiCollectionResponse,
  strapiFetch,
} from './common-strapi-fetch';

export interface InsightArticleMeta {
  categorySlug: string | null;
  publishedAt: string | null;
  source?: InsightSource;
}

interface MetaRow {
  slug?: string;
  publishedAt?: string | null;
  category?: { slug?: string | null } | null;
  blocks?: unknown;
}

const PAGE_SIZE = 100;
const MAX_PAGES = 20;

const fetchRows = async (query: Record<string, string>) => {
  const rows: MetaRow[] = [];
  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const search = new URLSearchParams({
      ...query,
      'pagination[page]': String(page),
      'pagination[pageSize]': String(PAGE_SIZE),
    });
    const response = await strapiFetch<StrapiCollectionResponse<MetaRow>>(
      `/api/articles?${search}`,
    );
    rows.push(...response.data);
    if (page >= (response.meta?.pagination?.pageCount ?? 1)) break;
  }
  return rows;
};

/**
 * 글 slug → 갈래·발행일·원문. 원문은 본문 블록을 읽어야 해서 소식 해설 글만
 * 따로 한 번 더 조회한다.
 */
export const getInsightArticleMeta = cache(
  async (): Promise<Map<string, InsightArticleMeta>> => {
    const [rows, newsRows] = await Promise.all([
      fetchRows({
        'fields[0]': 'slug',
        'fields[1]': 'publishedAt',
        'populate[category][fields][0]': 'slug',
      }),
      fetchRows({
        'fields[0]': 'slug',
        'filters[category][slug][$eq]': 'news-note',
        'populate[blocks][populate]': '*',
      }),
    ]);
    const sources = new Map(
      newsRows.map((row) => [row.slug, parseInsightSource(row.blocks)]),
    );
    return new Map(
      rows.flatMap((row) =>
        row.slug
          ? [
              [
                row.slug,
                {
                  categorySlug: row.category?.slug ?? null,
                  publishedAt: row.publishedAt ?? null,
                  source: sources.get(row.slug),
                },
              ] as const,
            ]
          : [],
      ),
    );
  },
);
