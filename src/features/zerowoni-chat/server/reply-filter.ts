import { isAllowedLink } from '../model/link-policy';

// 모델 답에서 허용 목록 밖의 주소를 지운다. 사이트 데이터나 사용자 글에 숨은 지시가
// 모델에게 외부 링크를 내게 해도 사용자 화면에는 남지 않게 하는 마지막 방어선이다.
const URL_PATTERN =
  /(?:https?:\/\/|www\.)[A-Za-z0-9\-._~:/?#[\]@!$&'*+,;=%]+/gi;
const TRAILING = /[.,;:!?]+$/;
const MAX_HOLD = 300;

export const stripDisallowedLinks = (text: string): string =>
  text.replace(URL_PATTERN, (match) => {
    const trimmed = match.replace(TRAILING, '');
    return isAllowedLink(trimmed) ? match : '';
  });

const hasUrlMarker = (text: string): boolean => /:\/\/|www\./i.test(text);

/**
 * 스트리밍용 필터. 주소가 조각 사이에서 끊겨도 놓치지 않도록 마지막 공백 뒤 낱말은
 * 다음 조각이 올 때까지 붙들어 둔다.
 */
export class ReplyLinkFilter {
  private buffer = '';
  private discarding = false;

  public push(chunk: string): string {
    this.buffer += chunk;
    if (this.discarding) {
      const space = this.buffer.search(/\s/);
      if (space < 0) {
        this.buffer = '';
        return '';
      }
      this.buffer = this.buffer.slice(space);
      this.discarding = false;
    }

    let lastSpace = -1;
    for (let i = this.buffer.length - 1; i >= 0; i -= 1) {
      if (/\s/.test(this.buffer[i])) {
        lastSpace = i;
        break;
      }
    }
    if (lastSpace < 0) {
      if (this.buffer.length <= MAX_HOLD) return '';
      // 공백 없이 너무 긴 덩어리: 주소 표지가 있으면 통째로 버리고 공백이 나올 때까지 버린다.
      if (hasUrlMarker(this.buffer)) {
        this.buffer = '';
        this.discarding = true;
        return '';
      }
      const out = this.buffer;
      this.buffer = '';
      return out;
    }
    const ready = this.buffer.slice(0, lastSpace + 1);
    this.buffer = this.buffer.slice(lastSpace + 1);
    return stripDisallowedLinks(ready);
  }

  public flush(): string {
    const rest = this.discarding ? '' : stripDisallowedLinks(this.buffer);
    this.buffer = '';
    this.discarding = false;
    return rest;
  }
}
