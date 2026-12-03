'use client';

import { createContext, use, useEffect, useMemo, useState } from 'react';
import {
  getPublicDocumentAuthBootstrap,
  PUBLIC_AUTH_BOOTSTRAP_STATES,
  type PublicAuthBootstrapState,
} from './public-auth-bootstrap-state';

const PublicAuthBootstrapContext = createContext<PublicAuthBootstrapState>(
  PUBLIC_AUTH_BOOTSTRAP_STATES.AUTHENTICATED,
);

export function PublicAuthBootstrap({
  children,
  hasRefreshTokenHint,
}: {
  children: React.ReactNode;
  // 서버가 이 요청의 refresh_token 쿠키 유무를 읽어 넘긴 첫 렌더 힌트다.
  // undefined면(호출부가 아직 안 넘기는 옛 경로 등) 신호가 없는 것으로
  // 취급해 기존처럼 보수적으로 프로브를 친다. 하위 호환용 기본값이지
  // 정상 경로에서 의도적으로 undefined를 넘기라는 뜻이 아니다.
  hasRefreshTokenHint?: boolean;
}) {
  const [state, setState] = useState<PublicAuthBootstrapState>(
    PUBLIC_AUTH_BOOTSTRAP_STATES.PENDING,
  );

  useEffect(() => {
    let active = true;
    getPublicDocumentAuthBootstrap(hasRefreshTokenHint).then(
      (result) => {
        if (active) setState(result);
      },
      () => {
        if (active) setState(PUBLIC_AUTH_BOOTSTRAP_STATES.DEGRADED);
      },
    );
    return () => {
      active = false;
    };
  }, [hasRefreshTokenHint]);

  const value = useMemo(() => state, [state]);
  return (
    <PublicAuthBootstrapContext.Provider value={value}>
      {children}
    </PublicAuthBootstrapContext.Provider>
  );
}

export const usePublicAuthBootstrapState = () =>
  use(PublicAuthBootstrapContext);
