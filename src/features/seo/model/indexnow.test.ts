import { describe, expect, it } from 'vitest';
import { fitArticleDescription, fitArticleTitle } from '@/utils/seo-length';
import {
  buildIndexNowPayload,
  collectRecentSitemapUrls,
  findIndexNowKey,
  selectRecentUrls,
} from './indexnow';

const NOW = Date.parse('2026-12-30T00:00:00.000Z');
const KEY = 'a'.repeat(32);

describe('IndexNow 대상 고르기', () => {
  it('seo-0018 P1: 최근에 바뀐 글·게시물만 보낸다', () => {
    const urls = selectRecentUrls(
      [
        {
          type: 'ARTICLE',
          canonicalPath: '/insights/new',
          updatedAt: '2026-12-29T12:00:00.000Z',
        },
        {
          type: 'POST',
          canonicalPath: '/community/7',
          updatedAt: '2026-12-29T23:00:00.000Z',
        },
        {
          type: 'ARTICLE',
          canonicalPath: '/insights/old',
          updatedAt: '2026-12-01T00:00:00.000Z',
        },
        {
          type: 'STATIC',
          canonicalPath: '/',
          updatedAt: '2026-12-30T00:00:00.000Z',
        },
      ],
      NOW,
    );

    expect(urls).toEqual([
      'https://www.zeroone.it.kr/insights/new',
      'https://www.zeroone.it.kr/community/7',
    ]);
  });

  it('seo-0018 P1: 키 파일이 아닌 txt 는 키로 쓰지 않는다', () => {
    expect(findIndexNowKey(['ads.txt', 'robots.txt'])).toBeUndefined();
    expect(findIndexNowKey(['ads.txt', `${KEY}.txt`])).toBe(KEY);
    expect(buildIndexNowPayload(KEY, []).keyLocation).toBe(
      `https://www.zeroone.it.kr/${KEY}.txt`,
    );
  });
});

describe('IndexNow 사이트맵 읽기', () => {
  const HOST = 'https://www.zeroone.it.kr';
  const entry = (path: string, lastmod: string) =>
    `<url><loc>${HOST}${path}</loc><lastmod>${lastmod}</lastmod></url>`;
  const pages: Record<string, string> = {
    [`${HOST}/sitemap.xml`]: `<sitemapindex>${[
      `${HOST}/sitemaps/static/a.xml`,
      `${HOST}/sitemaps/post/b.xml`,
      'https://evil.example/sitemaps/post/c.xml',
    ]
      .map((loc) => `<sitemap><loc>${loc}</loc></sitemap>`)
      .join('')}</sitemapindex>`,
    [`${HOST}/sitemaps/post/b.xml`]: `<urlset>${[
      entry('/community/7?a=1&amp;b=2', '2026-12-29T23:00:00+09:00'),
      entry('/community/1', '2026-12-01T00:00:00+09:00'),
      '<url><loc>https://evil.example/x</loc><lastmod>2026-12-30T00:00:00Z</lastmod></url>',
    ].join('')}</urlset>`,
  };

  it('seo-0018 P1: 글 종류의 최근 주소만 고르고 다른 도메인은 읽지 않는다', async () => {
    const read: string[] = [];
    const urls = await collectRecentSitemapUrls(async (url) => {
      read.push(url);
      return pages[url];
    }, NOW);

    expect(urls).toEqual([`${HOST}/community/7?a=1&b=2`]);
    expect(read).toEqual([
      `${HOST}/sitemap.xml`,
      `${HOST}/sitemaps/post/b.xml`,
    ]);
  });

  it('seo-0018 P1: 색인 형식이 아니면 실패로 끝낸다', async () => {
    await expect(
      collectRecentSitemapUrls(async () => '<html></html>', NOW),
    ).rejects.toThrow('하위 사이트맵');
  });
});

describe('글 제목·설명 길이 보강', () => {
  it('seo-0018 P4: 짧으면 덧붙이고 충분하면 그대로 둔다', () => {
    expect(fitArticleTitle('API키').length).toBeGreaterThanOrEqual(30);
    const long = '코덱스와 클로드 코드를 6주 써 보고 남긴 비교 기록';
    expect(fitArticleTitle(long)).toBe(`${long} | ZERO ONE IT`);
    expect(fitArticleDescription('짧은 설명').length).toBeGreaterThanOrEqual(
      70,
    );
    expect(fitArticleDescription('가'.repeat(300))).toHaveLength(160);
  });
});
