// Claude Code 6주 1:1 챌린지 상세 랜딩 정적 콘텐츠 v1.0.0 (2026-12-20).
// 마케팅 정적 페이지: API 없음. 문구 변경은 이 파일만 수정한다.
// 근거: ADR-B040(평가 두 축)·B041(수료증)·B042(가격)·B043(6주 구성),
// 내용 정본 tutoring-funnel/v090/inflow-v3.0/brief-v4.0.0.md.
// 주차별 결과물 그림은 실제 학생 기록이 아닌 견본(학생A)이다.

export const CHALLENGE_NAME = 'Claude Code 6주 1:1 챌린지';

export const CHALLENGE_APPLY_HREF =
  'https://docs.google.com/forms/d/e/1FAIpQLSc6lKAqcTlgub_LghE19dmhb06fDOJvhA9Gei8Ul-qwAUb3kg/viewform?utm_source=zeroone&utm_medium=landing&utm_campaign=claude-code-challenge';

export const CHALLENGE_APPLY_LABEL = '지원서 쓰기 (7분)';

/** 히어로 아래 핵심 조건 4칸 */
export const HERO_FACTS = [
  { label: '기간', value: '6주' },
  { label: '방식', value: '1:1 확인, 매주' },
  { label: '수강료', value: '20만원' },
  { label: '결제', value: '1주차 합격 뒤' },
] as const;

/** 6주 뒤 손에 남는 것 */
export const HERO_OUTCOMES = [
  '내 GitHub 저장소',
  '내 주소로 열리는 서비스',
  '기획서·테스트 표',
  '설명할 수 있는 코드',
  '수료증',
] as const;

/** 거르기: 맞는 분 / 안 맞는 분 */
export const FIT_YES = [
  'AI로 화면은 만들어 봤는데, 어떻게 돌아가는지는 설명을 못 하는 분',
  '정해진 강의 시간 없이 퇴근 뒤·주말에 내 속도로 하고 싶은 분',
  '혼자 하면 중간에 멈춰서, 매주 확인해 줄 사람이 필요한 분',
] as const;

export const FIT_NO = [
  '강의 영상을 보며 따라 치는 수업을 찾는 분',
  '매주 일요일 23:59 제출 기한을 지킬 시간이 없는 분',
  '결과물을 누가 대신 만들어 주길 원하는 분',
] as const;

/** 공감: 3줄 */
export const PAIN_LINES = [
  'AI가 짜 준 코드는 돌아가는데, 왜 돌아가는지 모릅니다.',
  '누가 "이건 왜 이렇게 했어요?"라고 물으면 말이 막힙니다.',
  '그래서 고치지도 못하고, 남에게 보여 주지도 못합니다.',
] as const;

export const PAIN_ANSWER =
  '만드는 건 이제 누구나 합니다. 차이는 무엇을 왜 이렇게 만들었는지 설명할 수 있느냐에서 납니다.';

export type WeekId = 1 | 2 | 3 | 4 | 5 | 6;

export interface ChallengeWeek {
  week: WeekId;
  title: string;
  badge?: string;
  todo: string;
  terms: string;
  question: string;
  artifact: string;
}

/** 6주 흐름: 주차별 할 것·용어·고정 질문·남는 결과물 */
export const WEEKS: readonly ChallengeWeek[] = [
  {
    week: 1,
    title: '에이전트와 내 저장소',
    badge: '합불 주차',
    todo: 'Claude Code를 설치하고 CLAUDE.md·훅으로 내 에이전트를 세팅합니다. 내 GitHub 저장소를 만들고 첫 push를 합니다.',
    terms: 'AI, LLM, 토큰, 컨텍스트, 프롬프트, 에이전트, 저장소',
    question: '에이전트와 일반 챗봇은 무엇이 다른가요?',
    artifact: '내 저장소 첫 화면(README)과 CLAUDE.md',
  },
  {
    week: 2,
    title: '서비스 흐름과 첫 배포',
    todo: '브라우저에서 서버, DB까지 데이터가 어떻게 흐르는지 그려 봅니다. Vercel로 배포하고 Supabase를 연결합니다.',
    terms: '프론트엔드, 백엔드, DB, API, 요청·응답, 배포',
    question: '버튼을 누르면 데이터는 어디를 거쳐 저장되나요?',
    artifact: '서비스 구조도와 내 주소로 열린 첫 페이지',
  },
  {
    week: 3,
    title: '기획과 디자인',
    todo: '무엇을 만들고 무엇을 뺄지 정합니다. 기획서(PRD) 한 장, 유저 플로우, 와이어프레임 3화면을 직접 고쳐 가며 완성합니다.',
    terms: '사용자·문제, MVP, 포함·제외 범위, 화면 흐름',
    question: '이 기능은 왜 넣었고, 저 기능은 왜 뺐나요?',
    artifact: '기획서(PRD) 한 장, 유저 플로우, 와이어프레임 3화면',
  },
  {
    week: 4,
    title: '개발',
    todo: 'Claude Code로 핵심 기능을 만듭니다. 작업을 이슈로 쪼개고, AI가 짠 코드 중 고친 곳을 기록합니다.',
    terms: 'CRUD, 서버 실행, 로그, 개발자 도구, PR, 코드 리뷰',
    question: 'AI가 짠 코드 중 어디를 왜 고쳤나요?',
    artifact: '핵심 기능이 동작하는 화면(전·후)과 이슈 3개 완료',
  },
  {
    week: 5,
    title: '배포와 QA',
    todo: '깨지는 곳을 직접 찾습니다. 테스트 케이스를 쓰고 돌려서 결과를 남기고, 버그 하나를 리포트로 정리해 고칩니다.',
    terms: '테스트 케이스, 회귀, 도메인, 시크릿',
    question: '배포한 뒤 깨지는 곳을 어떻게 찾고 확인했나요?',
    artifact: '테스트 케이스 표와 버그 리포트 1건',
  },
  {
    week: 6,
    title: '개선과 최종 디펜스',
    badge: '수료 주차',
    todo: '사용자 의견을 받아 개선하고 릴리스 노트 v1.0을 씁니다. 내 서비스를 5분 동안 설명하고 질문에 답합니다.',
    terms: '회고, 결정 기록, 릴리스 노트',
    question: '6주 동안 내린 결정 중 가장 어려웠던 것은 무엇이었나요?',
    artifact: '개선 전후 비교, 릴리스 노트 v1.0, 최종 디펜스',
  },
];

/** 매주 공통 */
export const WEEKLY_ROUTINE = [
  { title: '용어 공부', body: '그 주 용어를 내 말로 정리합니다.' },
  {
    title: '실습 과제',
    body: '그 주 결과물을 만들어 일요일 23:59까지 push합니다.',
  },
  {
    title: '구술 질문 10분',
    body: '전화나 Zoom으로 꼬리질문을 받습니다. 시간은 내가 고릅니다.',
  },
  {
    title: '결과물 디펜스',
    body: 'GitHub에 남긴 질문에 답을 달면 피드백이 돌아옵니다.',
  },
] as const;

/** 평가 두 축 */
export const EVAL_AXES = [
  {
    name: '용어 꼬리질문',
    format: 'LIVE 10분 · 전화 또는 Zoom',
    why: '기본 용어를 알아야 AI에게 일을 정확히 시키고, 에이전트의 실수를 잡아냅니다.',
  },
  {
    name: '결과물 설명',
    format: 'GitHub · 비동기',
    why: '내 서비스의 강점·약점·리스크를 아는 것이 제품 책임자의 기본입니다.',
  },
] as const;

export type EvalResult = '통과' | '보완' | '실패';

/** 피드백 표 견본 (학생A, 실제 기록 아님) */
export const EVAL_SAMPLE: readonly {
  week: WeekId;
  term: EvalResult;
  artifact: EvalResult;
  note: string;
}[] = [
  {
    week: 1,
    term: '통과',
    artifact: '통과',
    note: '토큰 정의를 내 저장소 예로 다시 쓰기',
  },
  {
    week: 2,
    term: '보완',
    artifact: '통과',
    note: '키를 코드에서 빼는 이유 말해 보기',
  },
  {
    week: 3,
    term: '통과',
    artifact: '보완',
    note: '제외 범위를 PRD에 한 줄 남기기',
  },
  {
    week: 4,
    term: '통과',
    artifact: '통과',
    note: '고친 코드 두 곳의 이유가 분명함',
  },
  {
    week: 5,
    term: '보완',
    artifact: '실패',
    note: 'TC-03 실패 원인을 다시 확인하기',
  },
  {
    week: 6,
    term: '통과',
    artifact: '통과',
    note: '가장 어려운 결정을 근거와 함께 설명',
  },
];

/** 가격·합격 구조 */
export const PRICE_STEPS = [
  { step: '01', title: '지원서', body: '7분이면 씁니다.' },
  { step: '02', title: '1주차 진행', body: '결제 없이 시작합니다.' },
  { step: '03', title: '합격 안내', body: '불합격이면 비용은 없습니다.' },
  { step: '04', title: '결제 뒤 2~6주차', body: '20만원, 6주 전체입니다.' },
] as const;

export const PRICE_NOTES = [
  '1주차 합격 뒤에 결제합니다. 불합격이면 무료입니다.',
  'Claude Code를 쓰려면 Anthropic Claude Pro 구독이 필요하고, 구독료는 수강료와 별도입니다.',
] as const;

/** 강사 */
export const INSTRUCTOR = {
  name: '조성진',
  role: 'ZERO ONE IT 운영 · 개발자',
  facts: [
    { value: '300명', label: '스터디 누적 인원' },
    { value: '5개', label: '직접 운영 중인 서비스' },
  ],
  services: [
    'ZERO ONE IT',
    '경제링고',
    'AI Character Chat',
    'AI nomad agent',
    'AI Contents Studio',
  ],
  github: 'https://github.com/seong-jin-jo',
} as const;

/** FAQ: 답은 결정 원장·안내문에 있는 사실만 */
export const FAQS = [
  {
    q: '강의 영상이 있나요?',
    a: '정해진 강의는 없습니다. 그 주 용어와 과제를 스스로 공부하고, 매주 구술 질문과 결과물 디펜스 두 가지로 확인받습니다.',
  },
  {
    q: '1주차에 불합격하면 어떻게 되나요?',
    a: '결제하지 않습니다. 1주차는 무료로 진행하고, 합격한 분만 20만원을 내고 2주차로 넘어갑니다.',
  },
  {
    q: '수강료 말고 드는 비용이 있나요?',
    a: 'Claude Code를 쓰려면 Anthropic Claude Pro 구독이 필요합니다. 구독은 본인 계정으로 하고, 구독료는 수강료와 별도입니다.',
  },
  {
    q: '구술 질문은 언제 하나요?',
    a: '주 1회 10분, 전화나 Zoom으로 합니다. 시간은 편한 때를 골라 알려 주시면 됩니다.',
  },
  {
    q: '연락이 자주 오나요?',
    a: '강사가 먼저 연락하는 건 정해진 피드백 시간뿐입니다. 모르는 것이 있으면 언제든 먼저 질문하셔도 됩니다.',
  },
  {
    q: '다른 수강생과 함께하나요?',
    a: '1:1이 기본입니다. 원하면 기수별 GitHub Discussions에서 서로의 결과물을 볼 수 있고, 단톡방은 없습니다.',
  },
  {
    q: '제출 기한을 놓치면요?',
    a: '한 번 놓치면 사정을 듣고 알려 드리고, 두 번 놓치면 수업을 종료합니다.',
  },
  {
    q: '우수 수료는 어떻게 받나요?',
    a: '모든 수료생은 같은 양식의 수료증을 받고, 6주 기록이 좋으면 "우수 수료"로 표기합니다. 점수와 주차 기록은 수료증의 QR을 찍으면 나오는 페이지에서 볼 수 있습니다.',
  },
] as const;
