// 제로워니 상담 채팅의 서버·클라이언트 공용 상수. 환경변수는 읽지 않는다(server/config.ts).

export const KAKAO_CONSULT_URL = 'http://pf.kakao.com/_VmCYn';

export const MAX_INPUT_CHARS = 500;
/** 이력에 실려 오는 이전 답은 이 길이까지만 받는다(클라이언트가 지어낸 답 방어). */
export const MAX_ASSISTANT_HISTORY_CHARS = 1_200;
/** 모델에 보내는 이력의 최대 개수(질문·답 합쳐서). 8턴 = 16개. */
export const MAX_HISTORY_MESSAGES = 16;
/** 비로그인이 받을 수 있는 답 수. 이 수만큼 답한 뒤 다음 질문에 로그인 카드가 나온다. */
export const ANON_REPLY_LIMIT = 2;

export const CHAT_ENDPOINT = '/api/zerowoni/chat';
export const KIND_HEADER = 'x-zerowoni-kind';
/** 오늘 남은 전체 답변 수(서버 공유 카운터 값). 답·한도 응답에 붙는다. */
export const REMAINING_HEADER = 'x-zerowoni-remaining';
export const LIMIT_HEADER = 'x-zerowoni-limit';

export type ChatReplyKind = 'reply' | 'login_required' | 'limit' | 'disabled';

export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

export const LIMIT_MESSAGE = `오늘 몫은 끝났어요, 내일 다시 와요. 급하시면 카톡 상담으로 편하게 물어봐 주세요. ${KAKAO_CONSULT_URL}`;
export const ERROR_MESSAGE = `지금은 제로워니가 답을 못 드려요. 잠시 뒤에 다시 물어보거나 카톡으로 물어봐 주세요. ${KAKAO_CONSULT_URL}`;
