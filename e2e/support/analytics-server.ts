import { type ChildProcess, spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { createServer } from 'node:net';

/** 측정 ID 가 없는 환경에서 쓰는 가짜 ID. 수집은 전부 막혀 어디에도 가지 않는다. */
export const MEASUREMENT_ID =
  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || 'G-E2ESTUB00';

const freePort = (): Promise<number> =>
  new Promise((resolve, reject) => {
    const server = createServer();
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      server.close(() =>
        address && typeof address === 'object'
          ? resolve(address.port)
          : reject(new Error('빈 포트를 못 찾았다')),
      );
    });
  });

export interface AnalyticsServer {
  origin: string;
  stop: () => void;
}

/**
 * 분석 로더는 측정 ID 가 있어야 뜬다. 빌드에 ID 가 없으면 서버 컴포넌트가 실행할 때
 * 환경변수를 읽으므로, 같은 빌드를 ID 를 넣은 서버로 하나 더 띄운다. 그러면 CI 가 ID 를
 * 넣지 않아도 시험이 돈다. 대상이 원격이거나 빌드가 없으면 대상 주소를 그대로 쓴다.
 */
export const startAnalyticsServer = async (
  baseUrl: string,
): Promise<AnalyticsServer> => {
  const target = new URL(baseUrl);
  const isLocal = ['127.0.0.1', 'localhost'].includes(target.hostname);
  if (!isLocal || !existsSync('.next/BUILD_ID')) {
    return { origin: target.origin, stop: () => {} };
  }

  const port = await freePort();
  const origin = `http://127.0.0.1:${port}`;
  const child: ChildProcess = spawn(
    process.execPath,
    [
      'node_modules/next/dist/bin/next',
      'start',
      '-H',
      '127.0.0.1',
      '-p',
      String(port),
    ],
    {
      env: { ...process.env, NEXT_PUBLIC_GA_MEASUREMENT_ID: MEASUREMENT_ID },
      stdio: 'ignore',
      detached: true,
    },
  );
  const stop = () => {
    if (child.pid && child.exitCode === null) {
      process.kill(-child.pid, 'SIGTERM');
    }
  };

  const deadline = Date.now() + 45_000;
  while (Date.now() < deadline) {
    try {
      await fetch(`${origin}/login`, { signal: AbortSignal.timeout(10_000) });
      return { origin, stop };
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }
  stop();
  throw new Error('분석 시험용 서버가 45초 안에 뜨지 않았다');
};
