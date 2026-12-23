// 위젯을 숨기는 화면: 관리자, 로그인·가입·온보딩·결제 흐름, 강의의 결제·레슨·피드 화면.
// 강의의 /class/<slug>/home 과 /qa 는 숨기지 않는다.
const HIDDEN_PREFIXES = [
  '/admin',
  '/login',
  '/sign-up',
  '/onboarding',
  '/payment',
  '/redirection',
  '/offline',
];
// /class/<slug>/payment, /class/<slug>/lesson/<id> 등 수강·결제 흐름
const HIDDEN_PATTERNS = [
  /^\/class\/[^/]+\/(payment|lesson|learning|feed)(\/|$)/,
  /^\/class\/[^/]+\/[^/]+\/lesson(\/|$)/,
];

export const isZerowoniHiddenPath = (pathname: string | undefined): boolean => {
  if (!pathname) return false;
  if (
    HIDDEN_PREFIXES.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
    )
  ) {
    return true;
  }
  return HIDDEN_PATTERNS.some((pattern) => pattern.test(pathname));
};
