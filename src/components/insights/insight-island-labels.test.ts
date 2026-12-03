import { describe, expect, it } from 'vitest';
import {
  formatIslandProgressLabel,
  formatIslandTourLabel,
} from './insight-island-labels';

describe('formatIslandTourLabel', () => {
  it('이름에 이미 "섬"이 붙어 있으면 접미사를 또 붙이지 않는다', () => {
    // QA v1.4.0 NG-010 이 잡은 증상. 지도 API 가 "데이터베이스 섬" 을 주는데
    // 화면이 접미사를 덧붙여 "데이터베이스 섬 섬 둘러보기" 로 나왔다.
    expect(formatIslandTourLabel('데이터베이스 섬')).toBe(
      '데이터베이스 섬 둘러보기',
    );
  });

  it('이름에 "섬"이 없으면 접미사를 붙인다', () => {
    expect(formatIslandTourLabel('데이터베이스')).toBe(
      '데이터베이스 섬 둘러보기',
    );
  });

  it('이름 양끝 공백은 문구에 새지 않는다', () => {
    expect(formatIslandTourLabel('  네트워크 기초  ')).toBe(
      '네트워크 기초 섬 둘러보기',
    );
    expect(formatIslandTourLabel('  API와 통신 섬 ')).toBe(
      'API와 통신 섬 둘러보기',
    );
  });

  it('이름이 "섬" 한 글자여도 겹치지 않는다', () => {
    expect(formatIslandTourLabel('섬')).toBe('섬 둘러보기');
  });
});

describe('formatIslandProgressLabel', () => {
  it('비회원에게는 진행 수치 대신 글 편수를 보여준다', () => {
    // QA v1.4.0 NG-009 가 잡은 증상. 글이 0 편인 섬에서 비회원이
    // "0편 중 0편 열림" 을 봤다.
    expect(formatIslandProgressLabel(0, 0, false)).toBe('개념글 0편');
    expect(formatIslandProgressLabel(8, 0, false)).toBe('개념글 8편');
  });

  it('회원에게는 진행 수치를 그대로 보여준다', () => {
    expect(formatIslandProgressLabel(8, 3, true)).toBe('8편 중 3편 열림');
    expect(formatIslandProgressLabel(0, 0, true)).toBe('0편 중 0편 열림');
  });
});
