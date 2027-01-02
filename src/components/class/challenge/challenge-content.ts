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
  { label: '수강료', value: '25만원' },
  { label: '결제', value: '합격한 분만' },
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
  '만들고 싶은 서비스가 있거나 업무 자동화를 통해 새로운 가치를 창출하고 싶으신 분',
  '기획, 디자인, 개발, 인프라 운영, 마케팅까지 제품의 전 과정을 책임지는 역량을 기르고 싶으신 분',
  '공부든 일이든 스스로 계획하고 끝까지 완수해 본 경험이 있으신 분',
  '하루 1시간 이상, 6주 동안 꾸준히 하실 수 있는 분',
] as const;

export const FIT_NO = [
  '정해진 진도와 매뉴얼에 따라 수동적으로 학습하는 방식이 더 편하고 익숙하신 분',
  '제품 전체를 책임지는 AI 빌더보다 백엔드, 프론트엔드 등 특정 기술 영역의 깊은 전문성을 기르는 것이 우선인 분',
  '결과물을 누가 대신 만들어 주길 원하는 분',
  '매주 일요일 18:00 제출 기한을 지키기 어려운 분',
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
  /** 이번 주 전하는 메시지(노하우) */
  message: string;
  messageNote: string;
}

/** 6주 흐름: 주차별 할 것·용어·고정 질문·남는 결과물 */
export const WEEKS: readonly ChallengeWeek[] = [
  {
    week: 1,
    title: '에이전트와 내 저장소',
    todo: 'Claude Code를 설치하고 CLAUDE.md·훅으로 내 에이전트를 세팅합니다. 내 GitHub 저장소를 만들고 첫 push를 합니다.',
    terms: 'AI, LLM, 토큰, 컨텍스트, 프롬프트, 에이전트, 저장소',
    question: '에이전트와 일반 챗봇은 무엇이 다른가요?',
    artifact: '내 저장소 첫 화면(README)과 CLAUDE.md',
    message: 'AI를 잘 쓰는 사람의 세 가지 관점',
    messageNote:
      '컨텍스트 관리, 확률과 결정론, 최종 판단. 6주 내내 이 셋으로 돌아옵니다.',
  },
  {
    week: 2,
    title: '서비스 흐름과 첫 배포',
    todo: '브라우저에서 서버, DB까지 데이터가 어떻게 흐르는지 그려 봅니다. Vercel로 배포하고 Supabase를 연결합니다.',
    terms: '프론트엔드, 백엔드, DB, API, 요청·응답, 배포',
    question: '버튼을 누르면 데이터는 어디를 거쳐 저장되나요?',
    artifact: '서비스 구조도와 내 주소로 열린 첫 페이지',
    message: '흐름을 알아야 제대로 맡길 수 있다',
    messageNote:
      '기획부터 마케팅까지 전체 흐름을 알아야 AI에게 정확히 시킵니다.',
  },
  {
    week: 3,
    title: '에이전트 팀으로 기획과 디자인',
    todo: 'MCP로 바깥 자료를 연결하고 기획·디자인·검수 서브에이전트를 만듭니다. 같은 부탁을 그냥 한 번, 팀으로 한 번 해서 차이를 직접 봅니다.',
    terms: 'MCP, 서브에이전트, 모델 지식과 외부 지식, PRD, 화면 흐름',
    question: '이 기능은 왜 넣었고, 저 기능은 왜 뺐나요?',
    artifact: '기획서(PRD) 한 장, 유저 플로우, 와이어프레임 3화면',
    message: 'AI가 아는 것과 찾아와야 아는 것',
    messageNote:
      '모델이 이미 아는 지식과 바깥에서 가져올 지식을 나눠 시킵니다.',
  },
  {
    week: 4,
    title: '개발',
    todo: 'Claude Code로 핵심 기능을 만듭니다. 작업을 이슈로 쪼개고, AI가 짠 코드 중 고친 곳을 기록합니다.',
    terms: 'CRUD, 서버 실행, 로그, 개발자 도구, PR, 코드 리뷰',
    question: 'AI가 짠 코드 중 어디를 왜 고쳤나요?',
    artifact: '핵심 기능이 동작하는 화면(전·후)과 이슈 3개 완료',
    message: 'AI가 잊지 않게 일 시키는 법',
    messageNote:
      '대화를 언제 비우고, 무엇을 파일로 남겨 이어 가게 할지 배웁니다.',
  },
  {
    week: 5,
    title: '배포와 QA',
    todo: '깨지는 곳을 직접 찾습니다. 테스트 케이스를 쓰고 돌려서 결과를 남기고, 버그 하나를 리포트로 정리해 고칩니다.',
    terms: '테스트 케이스, 회귀, 도메인, 시크릿',
    question: '배포한 뒤 깨지는 곳을 어떻게 찾고 확인했나요?',
    artifact: '테스트 케이스 표와 버그 리포트 1건',
    message: '꼭 지킬 것은 부탁 말고 장치로',
    messageNote:
      '지시는 가끔 잊고 장치는 매번 돕니다. 훅과 검수 에이전트로 붙잡습니다.',
  },
  {
    week: 6,
    title: '개선과 최종 디펜스',
    badge: '수료 주차',
    todo: '사용자 의견을 받아 개선하고 릴리스 노트 v1.0을 씁니다. 내 서비스를 5분 동안 설명하고 질문에 답합니다.',
    terms: '회고, 결정 기록, 릴리스 노트',
    question: '6주 동안 내린 결정 중 가장 어려웠던 것은 무엇이었나요?',
    artifact: '개선 전후 비교, 릴리스 노트 v1.0, 최종 디펜스',
    message: '마지막 판단과 책임은 내가 진다',
    messageNote: '무엇을 승인하고 무엇을 돌려보낼지 스스로 정합니다.',
  },
];

/** 매주 공통 */
export const WEEKLY_ROUTINE = [
  { title: '용어 공부', body: '그 주 용어를 내 말로 정리합니다.' },
  {
    title: '실습 과제',
    body: '그 주 결과물을 만들어 일요일 18:00까지 push합니다.',
  },
  {
    title: '라이브 세션 40분',
    body: '주말 Zoom에서 같은 주차 수강생과 함께, 한 분씩 꼬리질문을 받습니다.',
  },
  {
    title: '결과물 디펜스',
    body: 'GitHub에 남긴 질문에 답을 달면 피드백이 돌아옵니다.',
  },
] as const;

export type EvalResult = '통과' | '보완' | '실패';

/** 가격·합격 구조 */
export const PRICE_STEPS = [
  { step: '01', title: '지원서', body: '7분이면 씁니다.' },
  { step: '02', title: '합격 안내', body: '함께할 분께만 카톡으로 드립니다.' },
  { step: '03', title: '결제 뒤 1주차', body: '입금이 확인되면 시작합니다.' },
  { step: '04', title: '7일 안 환불', body: '맞지 않으면 전액 돌려드립니다.' },
] as const;

export const PRICE_NOTES = [
  '불합격하면 원칙적으로 다시 지원할 수 없습니다. 꼭 하고 싶은 이유가 있다면 따로 연락해 소명하실 수 있습니다.',
  '매주 라이브 세션과 1:1 리뷰가 포함됩니다. 다른 기수 라이브 세션에도 들어와 예습·복습할 수 있습니다.',
  'Claude Code를 쓰려면 Anthropic Claude Pro 구독(월 20달러, 약 3만원)이 필요하고, 구독료는 수강료와 별도입니다.',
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
    a: '정해진 강의는 없습니다. 그 주 용어와 과제를 스스로 공부하고, 매주 라이브 세션과 1:1 리뷰 두 가지로 확인받습니다.',
  },
  {
    q: '지원에서 떨어지면 다시 지원할 수 있나요?',
    a: '원칙적으로 재지원은 받지 않습니다. 다만 따로 연락해 이유를 설명해 주시면 다시 검토합니다.',
  },
  {
    q: '1주차에 불합격하면 어떻게 되나요?',
    a: '1주차 판정에서 이어 가기 어렵다고 정해지면 낸 수강료를 전액 돌려드립니다.',
  },
  {
    q: '수강료 말고 드는 비용이 있나요?',
    a: 'Claude Code를 쓰려면 Anthropic Claude Pro 구독이 필요합니다. 구독은 본인 계정으로 하고, 구독료는 수강료와 별도입니다.',
  },
  {
    q: '라이브 세션은 언제 하나요?',
    a: '주말에 Zoom으로 40분 합니다. 시간은 기수별로 정해 미리 알려 드리고, 빠진 주는 다른 기수 세션에서 보강할 수 있습니다.',
  },
  {
    q: '연락이 자주 오나요?',
    a: '강사가 먼저 연락하는 건 정해진 피드백 시간뿐입니다. 모르는 것이 있으면 언제든 먼저 질문하셔도 됩니다.',
  },
  {
    q: '다른 수강생과 함께하나요?',
    a: '과제와 리뷰는 1:1입니다. 주말 라이브 세션만 같은 주차 수강생과 함께합니다.',
  },
  {
    q: '제출 기한을 놓치면요?',
    a: '말없이 한 번이라도 놓치면 과정이 끝납니다. 사정이 있으면 기한 전에 미리 알려 주세요. 실패 판정이 2회 쌓여도 종료됩니다.',
  },
  {
    q: '우수 수료는 어떻게 받나요?',
    a: '모든 수료생은 같은 양식의 수료증을 받고, 6주 기록이 좋으면 "우수 수료"로 표기합니다. 점수와 주차 기록은 수료증의 QR을 찍으면 나오는 페이지에서 볼 수 있습니다.',
  },
] as const;

/** 목표 한 문장과 철학 (학생 노션 수업안내 원문) */
export const HERO_GOAL =
  '"나도 Claude Code 써 봤다"에서 멈추지 않습니다. AI를 지휘하고 결과에 책임지는 상위 1%가 6주의 목표입니다.';

export const MARKET_FACTS = [
  {
    value: '21만 1천 개',
    label: '3년 사이 줄어든 청년 일자리. 98.6%가 AI 노출이 큰 업종',
    source: '한국은행, 2025',
  },
  {
    value: '-19%',
    label: '미국 AI 노출 직군 22~25세 고용, 덜 노출된 또래와 비교',
    source: 'Stanford Digital Economy Lab, 2026',
  },
  {
    value: '+56%',
    label: '같은 직무에서 AI 기술을 갖춘 사람의 임금',
    source: 'Global AI Jobs Barometer, 2025',
  },
] as const;

export const BEFORE_AFTER = [
  {
    before: 'AI가 준 답을 읽고 복사한다',
    after: '일을 나눠 에이전트 팀에 맡긴다',
  },
  {
    before: '이해 못 한 채 승인만 누른다',
    after: '무엇을 돌려보낼지 내가 판단한다',
  },
  {
    before: '왜 돌아가는지 설명하지 못한다',
    after: '만든 이유와 약점까지 설명한다',
  },
  {
    before: '시키는 일을 하는 사람',
    after: '제품을 책임지는 사람',
  },
] as const;

export const BEFORE_AFTER_PHOTOS = [
  {
    when: '6주 전',
    text: 'AI에게 물어보고 복사만 한다',
    image: '/images/challenge/before-6weeks.jpg',
    tone: 'bg-white/10 text-white',
  },
  {
    when: '6주 뒤',
    text: 'AI를 지휘하고 결과에 책임진다',
    image: '/images/challenge/after-6weeks.jpg',
    tone: 'bg-rose-500 text-white',
  },
] as const;

export const PHILOSOPHY_LINE =
  'AI에게 개발을 맡길 수는 있어도, 제품에 대한 판단과 책임까지 맡길 수는 없습니다.';

export const GAINS = [
  {
    title: '운영하는 내 서비스',
    image: '/images/challenge/g1-service.jpg',
    body: '내 주소로 열리고, 사용자 피드백을 받아 직접 고치며 운영합니다.',
  },
  {
    title: '내 업무 자동화',
    image: '/images/challenge/g2-auto.jpg',
    body: '회사에서 실제로 돌려 볼 수 있는 자동화입니다.',
  },
  {
    title: '답할 수 있는 포트폴리오',
    image: '/images/challenge/g3-portfolio.jpg',
    body: '"왜 이렇게 만들었나"까지 답할 수 있는 취업·이직 결과물입니다.',
  },
] as const;

export const QNA_SAMPLE = [
  {
    who: '2주차 수강생',
    q: 'CLAUDE.md에 다 적어 두면 되는데 왜 스킬을 따로 쓰나요?',
    a: 'CLAUDE.md는 매번 통째로 읽힙니다. 길어질수록 중요한 줄이 묻혀요. 가끔 쓰는 절차는 스킬로 빼 두고 필요할 때만 펼치게 하세요.',
  },
  {
    who: '1주차 수강생',
    q: '훅이 스킬이랑 뭐가 다른지 아직 헷갈려요 ㅠㅠ',
    a: '스킬은 부르면 읽는 설명서, 훅은 안 불러도 도는 장치입니다. 절대 빠지면 안 되는 일이면 훅이에요.',
  },
  {
    who: '3주차 수강생',
    q: 'AI가 검수까지 해 주면 저는 어디를 봐야 하나요?',
    a: '되돌리기 어려운 것부터 보세요. 결제, 삭제, 공개. 거기만은 직접 눌러 보고 승인합니다.',
  },
] as const;

export const DIFF_ROWS = [
  {
    label: '틀렸을 때',
    ai: '틀린 줄 모르고 넘어간다',
    video: '혼자 찾는다',
    ours: '강사가 내 결과물을 보고 짚는다',
  },
  {
    label: '만드는 것',
    ai: '그때그때의 답',
    video: '강사와 똑같은 예제',
    ours: '내가 기획한 서비스, 업무 자동화',
  },
  {
    label: '이어 가는 힘',
    ai: '마음먹은 날만',
    video: '미루다 멈추기 쉽다',
    ours: '매주 제출하고 매주 확인받는다',
  },
  {
    label: '끝나면',
    ai: '대화 기록',
    video: '수강 완료',
    ours: '설명하고 책임질 수 있는 결과물',
  },
] as const;

/** 피드백 견본: 쓴 글 가운데 강사가 짚은 곳을 mark 로 표시 */
export const FEEDBACK_CASES = [
  {
    kind: '실습 피드백',
    where: 'GitHub Discussions',
    mine: '방명록을 배포했습니다. ',
    mark: '글이 잘 저장됩니다.',
    feedback:
      '저장까지 확인한 점 좋습니다. 그런데 지금은 누구나 남의 글을 지울 수 있어요. 어디서 막아야 할까요?',
    next: 'Supabase 권한 규칙을 켜고, 남의 글 삭제가 막히는 화면을 캡처했습니다.',
  },
  {
    kind: '용어 피드백',
    where: '노션',
    mine: '훅: Claude에게 ',
    mark: '꼭 지키라고 알려 주는 규칙.',
    feedback:
      '그건 CLAUDE.md에 더 가까워요. 알려 주는 것과 저절로 도는 것의 차이가 빠졌습니다. 지난주에 건 훅은 누가 실행했나요?',
    next: '훅: 정해 둔 순간에 내가 시키지 않아도 도는 장치.',
  },
] as const;

export const FEEDBACK_WHEN = [
  { title: '용어', body: '내 말로 쓴 정의에서 빠진 부분을 짚습니다' },
  { title: '결과물', body: 'GitHub에 올린 것을 보고 질문을 남깁니다' },
  { title: '설명', body: '주말 라이브 세션에서 꼬리질문으로 확인합니다' },
] as const;

export const INSTRUCTOR_STORY =
  '서비스를 만들고 운영하면서 지금의 작업 방식을 갖추기까지 5년이 걸렸습니다. 그사이 개발자 스터디를 2년 동안 꾸리며 300명과 같이 공부했고, 대학생·주니어부터 토스·카카오 출신, 10~20년 차까지 개발자·디자이너들과 팀을 꾸려 서비스 5개를 만들어 운영했습니다. 최근 1년 동안은 에이전트 사용에만 1,000만 원 가량을 쓰며 노하우를 쌓았습니다. 그 5년과 1년에서 배운 것을 6주 안에 전하는 것이 이 챌린지의 목표입니다.';
