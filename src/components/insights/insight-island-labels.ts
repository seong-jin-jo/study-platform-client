// 지도 화면이 섬 이름으로 만드는 문구 두 개. 화면 컴포넌트에서 떼어 둔 이유는
// 두 문구 다 QA 가 잡은 시안 이탈의 원인이었고, 규칙이 바뀌었는지를 렌더 없이
// 곧바로 검사할 수 있어야 하기 때문이다.

/**
 * 보조 CTA 문구.
 *
 * 섬 이름은 운영자가 짓는다. 지금 지도 API 가 주는 이름에는 "데이터베이스 섬"
 * 처럼 접미사가 이미 붙어 있는 것과 안 붙어 있는 것이 섞여 있다. 화면이 접미사를
 * 항상 덧붙이면 "데이터베이스 섬 섬 둘러보기" 가 된다. 이름은 그대로 두고 문구
 * 쪽에서 겹침만 없앤다. 데이터 정규화(G-SYNC-02)가 끝나 이름이 "데이터베이스" 로
 * 수렴해도 이 함수는 같은 결과를 낸다.
 */
export const formatIslandTourLabel = (name: string) => {
  const trimmed = name.trim();
  return trimmed.endsWith('섬')
    ? `${trimmed} 둘러보기`
    : `${trimmed} 섬 둘러보기`;
};

/**
 * 섬 이름 아래와 섬 dialog 가 함께 쓰는 진행 문구.
 *
 * 비회원에게는 진행 수치를 쓰지 않는다. 읽은 기록이 없어 언제나 0 이고, 글이 0 편인
 * 섬에서는 "0편 중 0편 열림" 이라는 뜻 없는 문장이 된다. 승인 시안이 비회원에게
 * 규정한 문구는 "개념글 N편" 이다.
 */
export const formatIslandProgressLabel = (
  articleCount: number,
  readCount: number,
  isAuthenticated: boolean,
) =>
  isAuthenticated
    ? `${articleCount}편 중 ${readCount}편 열림`
    : `개념글 ${articleCount}편`;
