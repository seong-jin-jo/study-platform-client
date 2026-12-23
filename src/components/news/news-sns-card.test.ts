import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { HomeNewsBundleCard } from '@/components/news/home-news-bundle';
import { NewsSnsCard } from '@/components/news/news-sns-card';
import { NewsSnsEmbed } from '@/components/news/news-sns-embed';
import { linkifySnsText } from '@/components/news/news-sns-text';
import type {
  HomeNewsBundle,
  HomeNewsItem,
  NewsSnsPost,
} from '@/types/news/home-news';

const ORIGINAL = '첫 줄입니다\n\n둘째 줄 https://example.com/a  두 칸 #태그';

function snsPost(overrides: Partial<NewsSnsPost> = {}): NewsSnsPost {
  return {
    platform: 'X',
    handle: 'alice',
    displayName: '앨리스',
    avatarUrl: 'https://pbs.twimg.com/profile_images/1/a.jpg',
    text: ORIGINAL,
    postUrl: 'https://x.com/alice/status/77',
    postedAt: '2026-12-21T01:00:00Z',
    imageUrl: 'https://pbs.twimg.com/media/zzz.jpg',
    likeCount: 1234,
    repostCount: 12,
    replyCount: 0,
    ...overrides,
  };
}

const plain = (markup: string) => markup.replace(/<[^>]+>/g, '');

const render = (props: Parameters<typeof NewsSnsCard>[0]) =>
  renderToStaticMarkup(createElement(NewsSnsCard, props));

describe('NewsSnsCard', () => {
  it('TC-SNS-C1 정상: 작성자·핸들·플랫폼 로고·시각·원문을 그대로 보인다', () => {
    const markup = render({ post: snsPost(), summary: '제로원이 쓴 요약' });

    expect(markup).toContain('앨리스');
    expect(markup).toContain('@alice');
    expect(markup).toContain('aria-label="X"');
    expect(markup).toContain('dateTime="2026-12-21T01:00:00Z"');
    // 원문은 한 글자도 고치지 않는다(줄바꿈·링크·공백 그대로).
    expect(plain(markup)).toContain(ORIGINAL);
    expect(markup).toContain('whitespace-pre-wrap');
    expect(markup).toContain('https://pbs.twimg.com/media/zzz.jpg');
  });

  it('TC-SNS-C2 정상: 원문 보기 링크는 새 창과 안전한 rel 이고 반응 수를 줄여 보인다', () => {
    const markup = render({ post: snsPost() });

    expect(markup).toContain('href="https://x.com/alice/status/77"');
    expect(markup).toContain('target="_blank"');
    expect(markup).toContain('rel="noopener noreferrer nofollow ugc"');
    expect(markup).toContain('원문 보기');
    expect(markup).toContain('>좋아요</span>1.2천');
    expect(markup).toContain('>리포스트</span>12');
    expect(markup).not.toContain('>답글</span>');
  });

  it('TC-SNS-C3 정상: 우리가 쓴 요약은 "제로원 한 줄"로 따로 라벨을 달고 원문을 대신하지 않는다', () => {
    const markup = render({ post: snsPost(), summary: '제로원이 쓴 요약' });

    expect(markup).toContain('제로원 한 줄');
    expect(markup).toContain('제로원이 쓴 요약');
    expect(plain(markup)).toContain(ORIGINAL);
    expect(render({ post: snsPost(), summary: '  ' })).not.toContain(
      '제로원 한 줄',
    );
  });

  it('TC-SNS-C4 경계: 본문은 6줄로 접고 더보기 단추는 서버 렌더에 없다', () => {
    const longText = '긴 글 '.repeat(120);
    const long = render({ post: snsPost({ text: longText }) });
    // 더보기 단추는 실제 화면 폭에서 잘릴 때만 브라우저에서 붙는다(서버 렌더에는 없다).
    expect(long).toContain('line-clamp-6');
    expect(long).not.toContain('더보기');
  });

  it('TC-SNS-C5 경계: Threads 는 Threads 로고, 사진·아바타·시각이 없어도 깨지지 않는다', () => {
    const markup = render({
      post: snsPost({
        platform: 'Threads',
        displayName: null,
        avatarUrl: null,
        imageUrl: null,
        postedAt: null,
        postUrl: 'https://www.threads.com/@alice/post/A1',
      }),
    });

    expect(markup).toContain('aria-label="Threads"');
    expect(markup).not.toContain('<time');
    expect(markup).not.toContain('<img');
    expect(markup).toContain('>A</span>'); // 아바타 대신 이름 첫 글자(핸들)
  });

  it('TC-SNS-C6 거절: http(s) 가 아닌 원문·사진 주소는 링크와 이미지로 내보내지 않는다', () => {
    const markup = render({
      post: snsPost({
        postUrl: 'javascript:alert(1)',
        imageUrl: 'data:text/html;base64,AAAA',
        avatarUrl: 'javascript:void(0)',
      }),
    });

    expect(markup).not.toContain('javascript:');
    expect(markup).not.toContain('data:text');
    expect(markup).not.toContain('원문 보기');
    expect(markup).not.toContain('<img');
  });

  it('TC-SNS-C7 정상: 상세 링크는 주어졌을 때만 둔다', () => {
    expect(render({ post: snsPost(), detailHref: '/news/17' })).toContain(
      'href="/news/17"',
    );
    expect(render({ post: snsPost() })).not.toContain('href="/news/');
  });
});

function newsItem(overrides: Partial<HomeNewsItem> = {}): HomeNewsItem {
  return {
    newsId: 17,
    title: 'AI 코딩 도구 이야기',
    summary: '제로원이 쓴 요약',
    domain: 'x.com',
    originalUrl: 'https://x.com/alice/status/77',
    sourceLabel: 'X 화제',
    sourceType: 'OPS_PICK',
    publishedAt: '2026-12-22T10:00:00+09:00',
    helpfulCount: 0,
    commentCount: 0,
    myHelpful: false,
    hasDetail: true,
    imageUrl: null,
    ...overrides,
  };
}

const renderBundle = (items: HomeNewsItem[]) =>
  renderToStaticMarkup(
    createElement(HomeNewsBundleCard, {
      bundle: {
        bundleIndex: 0,
        featuredNewsId: null,
        featuredHeading: null,
        items,
      } satisfies HomeNewsBundle,
      more: { items: [], remaining: 0 },
      showMore: true,
    }),
  );

describe('홈 소식 묶음의 SNS 카드', () => {
  it('TC-SNS-B1 정상: SNS 소식은 원문 카드로, 일반 소식은 기존 줄로 한 묶음에 섞여 보인다', () => {
    const markup = renderBundle([
      newsItem({ snsPost: snsPost() }),
      newsItem({
        newsId: 18,
        title: '토스 개발 글',
        domain: 'toss.tech',
        originalUrl: 'https://toss.tech/a',
        sourceLabel: '토스',
      }),
    ]);

    expect(markup).toContain('data-testid="home-news-sns-item"');
    expect(plain(markup)).toContain(ORIGINAL);
    expect(markup).toContain('href="/news/17"');
    expect(markup).toContain('data-testid="home-news-item"'); // 일반 소식 줄
    expect(markup).toContain('토스 개발 글');
    // 우리 제목은 화면에 보이지 않는 링크로만 있고(sr-only) 원문을 대신하지 않는다.
    expect(markup).not.toMatch(/<a(?![^>]*sr-only)[^>]*>AI 코딩 도구 이야기</);
  });

  it('TC-SNS-B2 경계: 첫 소식이 SNS 면 큰 사진 칸을 쓰지 않는다', () => {
    const markup = renderBundle([
      newsItem({
        snsPost: snsPost(),
        imageUrl: 'https://example.com/lead.jpg',
      }),
    ]);

    expect(markup).not.toContain('data-news-layout="lead"');
    expect(markup).toContain('data-sns-platform="X"');
  });
});

describe('NewsSnsCard X 표시 요건', () => {
  it('TC-SNS-C8 정상: 프로필·시각은 링크이고 원문 보기가 시각 옆 머리줄에 있다', () => {
    const markup = render({ post: snsPost(), summary: null });
    expect(markup).toContain('href="https://x.com/alice"');
    expect(markup).toMatch(
      /<a [^>]*href="https:\/\/x\.com\/alice\/status\/77"[^>]*><time/,
    );
    const header = markup.slice(0, markup.indexOf('</header>'));
    expect(header).toContain('data-testid="news-sns-original-link"');
  });

  it('TC-SNS-C9 정상: 본문 URL·멘션·해시태그에 링크만 입히고 글자는 그대로다', () => {
    const text = '보세요 https://example.com/a. @bob 와 #태그 끝';
    const nodes = linkifySnsText(text, 'X');
    const markup = renderToStaticMarkup(createElement('p', null, ...nodes));
    expect(markup.replace(/<[^>]+>/g, '')).toBe(text);
    expect(markup).toContain('href="https://example.com/a"');
    expect(markup).toContain('href="https://x.com/bob"');
    expect(markup).toContain('href="https://x.com/hashtag/%ED%83%9C%EA%B7%B8"');
    expect(markup).toContain('rel="noopener noreferrer nofollow ugc"');
  });

  it('TC-SNS-C10 거절: javascript: 같은 주소는 링크로 만들지 않고 글자로 둔다', () => {
    const nodes = linkifySnsText('x javascript:alert(1) 와 http://', 'Threads');
    const markup = renderToStaticMarkup(createElement('p', null, ...nodes));
    expect(markup).not.toContain('<a ');
  });
});

describe('linkifySnsText 경계', () => {
  const link = (text: string, platform: 'X' | 'Threads' = 'X') => {
    const markup = renderToStaticMarkup(
      createElement('p', null, ...linkifySnsText(text, platform)),
    );
    return {
      hrefs: [...markup.matchAll(/href="([^"]+)"/g)].map((m) => m[1]),
      plain: markup.replace(/<[^>]+>/g, ''),
    };
  };

  it('TC-SNS-C11 경계: 문장 끝 마침표는 멘션에서 뗀다', () => {
    expect(link('끝 @bob.').hrefs).toEqual(['https://x.com/bob']);
  });
  it('TC-SNS-C12 경계: 해시태그 뒤 쉼표·마침표는 태그에 넣지 않는다', () => {
    expect(link('#AI, 그리고 #LLM.').hrefs).toEqual([
      'https://x.com/hashtag/AI',
      'https://x.com/hashtag/LLM',
    ]);
  });
  it('TC-SNS-C13 경계: 여는 괄호 뒤 해시태그는 잡고 닫는 괄호는 뗀다', () => {
    expect(link('(#RAG)').hrefs).toEqual(['https://x.com/hashtag/RAG']);
  });
  it('TC-SNS-C14 경계: URL 은 한글 조사에서 끊는다', () => {
    expect(link('https://example.com/a를 보면').hrefs).toEqual([
      'https://example.com/a',
    ]);
  });
  it('TC-SNS-C15 거절: 이메일 주소는 멘션으로 링크하지 않는다', () => {
    expect(link('a@example.com').hrefs).toEqual([]);
  });
  it('TC-SNS-C16 거절: 낱말 속 # 는 해시태그가 아니다', () => {
    expect(link('C#은 좋다').hrefs).toEqual([]);
  });
  it('TC-SNS-C17 경계: 짝이 맞는 닫는 괄호는 URL 에 둔다', () => {
    const wiki = 'https://en.wikipedia.org/wiki/A_(b)';
    expect(link(`${wiki}.`).hrefs).toEqual([wiki]);
    expect(link(`(${wiki})`).hrefs).toEqual([wiki]);
    expect(link(`보세요 ${wiki}`).plain).toBe(`보세요 ${wiki}`);
  });
  it('TC-SNS-C18 경계: Threads 멘션은 점을 허용하되 끝 점만 뗀다', () => {
    expect(link('@a.b_c. 안녕', 'Threads').hrefs).toEqual([
      'https://www.threads.com/@a.b_c',
    ]);
  });
});

describe('NewsSnsEmbed', () => {
  it('TC-SNS-E1 정상: X 는 공식 blockquote 를 싣고 로드되기 전에는 우리 카드가 채운다', () => {
    const markup = renderToStaticMarkup(
      createElement(NewsSnsEmbed, { post: snsPost(), summary: '제로원 요약' }),
    );

    expect(markup).toContain('class="twitter-tweet"');
    expect(markup).toContain('data-testid="news-sns-fallback-card"');
    expect(markup).toContain('제로원 한 줄');
    expect(markup).toContain('href="https://x.com/alice/status/77"');
  });

  it('TC-SNS-E2 정상: Threads 는 상세에서도 공식 임베드 없이 우리 원문 카드와 한 줄만 쓴다', () => {
    const markup = renderToStaticMarkup(
      createElement(NewsSnsEmbed, {
        post: snsPost({
          platform: 'Threads',
          postUrl: 'https://www.threads.com/@alice/post/A1',
        }),
        summary: '제로원 요약',
      }),
    );

    expect(markup).not.toContain('text-post-media');
    expect(markup).not.toContain('<blockquote');
    expect(markup).toContain('data-testid="news-sns-fallback-card"');
    expect(markup).toContain('제로원 요약');
  });
});
