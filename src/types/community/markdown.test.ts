import { describe, expect, it } from 'vitest';
import {
  isCommunityMarkdownImageUrl,
  normalizeCommunityMarkdownImageSourcesForStorage,
  registerCommunityMarkdownTrustedImageUrl,
  toCommunityContentImagePath,
} from './markdown';

describe('community markdown image storage normalization', () => {
  it('extracts an internal image path from a signed public URL', () => {
    expect(
      toCommunityContentImagePath(
        'https://uploaded-files.32cd2fa416bea795bf67cbf65411103b.r2.cloudflarestorage.com/images/community-post-content/cover.png?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Signature=abc123',
      ),
    ).toBe('images/community-post-content/cover.png');
  });

  it('keeps community image paths canonical without a leading slash or query', () => {
    expect(
      toCommunityContentImagePath(
        '/images/community-post-content/cover.png?version=1',
      ),
    ).toBe('images/community-post-content/cover.png');
  });

  it('normalizes image src attributes before storage', () => {
    const normalized = normalizeCommunityMarkdownImageSourcesForStorage(
      '<p>본문</p><img src="https://api.zeroone.it.kr/images/community-post-content/cover.png?expires=1" alt="cover">',
    );

    expect(normalized).toBe(
      '<p>본문</p><img src="images/community-post-content/cover.png" alt="cover">',
    );
  });

  it('leaves non-community image sources unchanged for backend validation', () => {
    expect(
      normalizeCommunityMarkdownImageSourcesForStorage(
        '<img src="https://example.com/external.png" alt="external">',
      ),
    ).toBe('<img src="https://example.com/external.png" alt="external">');
  });
});

describe('BUG2 버킷 경로가 붙은 저장소 서명 주소', () => {
  const signed =
    'https://acc.r2.example.com/uploaded-files/images/community-post-content/a.png?X-Amz-Signature=b';

  it('BUG2-4 업로드 티켓이 준 주소는 저장할 수 있는 이미지로 받고 내부 경로로 바꾼다', () => {
    registerCommunityMarkdownTrustedImageUrl(signed);

    expect(isCommunityMarkdownImageUrl(signed)).toBe(true);
    expect(toCommunityContentImagePath(signed)).toBe(
      'images/community-post-content/a.png',
    );
  });

  it('BUG2-5 모르는 저장소 주소는 받지 않는다', () => {
    const other =
      'https://evil.example.com/bucket/images/community-post-content/a.png';

    expect(isCommunityMarkdownImageUrl(other)).toBe(false);
    expect(toCommunityContentImagePath(other)).toBeUndefined();
  });
});
