# 검색 노출 패치 0018 (SEO · AEO)

> STAMP: 2026-12-30 KST · claude-sonnet-5-6 · code-builder · 스킬 verify · 근거 https://www.indexnow.org/documentation · 고민: 발행 훅이 없어 하루 1회 예약 전송을 골랐다

요청서: 상위 저장소 docs/growth/campaigns/2026-12-w4/03-개통-geo-seo.md 4절 P1~P4.

## IndexNow
- 키 파일: `public/<32자리 hex>.txt`. 값은 그 파일에만 있다.
- 전송: 114 crontab 에서 매일 07:00 KST, `node scripts/seo/indexnow-submit.mjs`. 운영 사이트맵에서 최근 26시간에 바뀐 글·게시물·질문·소식만 보낸다. `--dry-run` 이면 보낼 목록만 출력한다. Node 22.18 이상.
- 114 에 두는 이유: 예약 작업과 자격증명을 한 곳에서 관리한다(회장 2027-01-01 18:06). 이 전송은 비밀값이 필요 없다.
- crontab 등록은 운영 반영 뒤에 한다. 등록 전에는 전송이 돌지 않는다.

## 홈 서버 렌더
`src/components/home/home-server-intro.tsx`. 방문자 분기(`public-root-home.tsx`)의 피드 아래에 둔다. 세션 확인 전에는 회원 HTML 에도 있지만 첫 화면 밖이고, 확인 뒤에는 회원 화면에서 빠진다.

## 시안 밖 추가

| 화면 | 더한 것 | 이유 | 되돌리기 |
|---|---|---|---|
| 홈(방문자) | 피드 아래 소개 문단, 챌린지·커뮤니티 링크, 최신 글 3개 | 검색 봇이 받는 홈 본문이 로딩 문구뿐이었다 | `page.tsx` 에서 한 줄 삭제 |
| 판매면 | Course·FAQPage JSON-LD(화면 변화 없음) | 답변 검색이 과정·질문을 읽게 함 | 컴포넌트 한 줄 삭제 |

## 남긴 것
- Course 의 가격(offers): 가격 결정 뒤에 넣는다.
- 인사이트 갈래 패치(0017)를 합칠 때: 글 상세의 메타는 0017 이 `insight-article-seo.ts` 로 옮겼다. 그 파일의 제목·설명에 `src/utils/seo-length.ts` 를 적용한다. `next.config.ts` 와 옮겨진 `insights/(list)/page.tsx` 에서도 충돌이 난다.
