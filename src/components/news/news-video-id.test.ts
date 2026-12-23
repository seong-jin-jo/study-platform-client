import { describe, expect, it } from 'vitest';
import {
  parseYoutubeVideoId,
  youtubeEmbedUrl,
  youtubeThumbnailUrl,
} from '@/components/news/news-video-id';

const ID = 'cuun2hXB_Zg';

describe('parseYoutubeVideoId', () => {
  it.each([
    ['TC-VID-P1 watch', `https://www.youtube.com/watch?v=${ID}`],
    ['TC-VID-P2 youtu.be', `https://youtu.be/${ID}`],
    ['TC-VID-P3 shorts', `https://www.youtube.com/shorts/${ID}`],
    ['TC-VID-P4 모바일', `https://m.youtube.com/watch?v=${ID}`],
    ['TC-VID-P5 www 없는 도메인', `https://youtube.com/watch?v=${ID}`],
  ])('%s: 영상 id 를 뽑는다', (_name, url) => {
    expect(parseYoutubeVideoId(url)).toBe(ID);
  });

  it('TC-VID-P6 타임스탬프·추가 파라미터는 무시한다', () => {
    expect(
      parseYoutubeVideoId(`https://youtu.be/${ID}?si=EoGeoBOuwUSWz-7V&t=42`),
    ).toBe(ID);
    expect(
      parseYoutubeVideoId(
        `https://www.youtube.com/watch?feature=share&t=90s&v=${ID}&list=PL1`,
      ),
    ).toBe(ID);
    expect(parseYoutubeVideoId(`https://youtu.be/${ID}/`)).toBe(ID);
  });

  it.each([
    ['11자가 아닌 id', 'https://youtu.be/short'],
    ['너무 긴 id', `https://youtu.be/${ID}XX`],
    ['허용 밖 문자', 'https://youtu.be/cuun2hXB_Z!'],
    ['v 없는 watch', 'https://www.youtube.com/watch'],
    ['채널 주소', 'https://www.youtube.com/@channel'],
    ['다른 호스트', `https://evil.example.com/watch?v=${ID}`],
    ['비슷한 호스트', `https://notyoutube.com/watch?v=${ID}`],
    ['하위 도메인 속임', `https://youtube.com.evil.com/watch?v=${ID}`],
    ['javascript 스킴', `javascript:alert(1)//youtu.be/${ID}`],
    ['깨진 주소', 'not a url'],
    ['빈 값', ''],
    ['null', null],
  ])('TC-VID-N1 %s: null', (_name, url) => {
    expect(parseYoutubeVideoId(url as string | null)).toBeNull();
  });

  it('TC-VID-U1 썸네일·임베드 주소는 정해진 호스트다', () => {
    expect(youtubeThumbnailUrl(ID)).toBe(
      `https://i.ytimg.com/vi/${ID}/hqdefault.jpg`,
    );
    expect(youtubeEmbedUrl(ID)).toBe(
      `https://www.youtube-nocookie.com/embed/${ID}?autoplay=1`,
    );
  });
});
