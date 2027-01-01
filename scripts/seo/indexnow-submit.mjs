#!/usr/bin/env node
// 운영 사이트맵에서 최근 26시간에 바뀐 주소를 골라 IndexNow 로 보낸다.
// 114 crontab 이 매일 07:00 KST 에 부른다: node scripts/seo/indexnow-submit.mjs
// --dry-run 이면 보낼 목록만 출력한다. 키는 public/ 의 공개 파일이라 비밀값이 필요 없다.
// TypeScript 모듈을 그대로 읽으므로 Node 22.18 이상이 필요하다.
import { readdir } from 'node:fs/promises';
import {
  buildIndexNowPayload,
  collectRecentSitemapUrls,
  findIndexNowKey,
  INDEXNOW_ENDPOINT,
} from '../../src/features/seo/model/indexnow.ts';

const dryRun = process.argv.includes('--dry-run');
const TIMEOUT_MS = 30_000;

const fetchText = async (url) => {
  const response = await fetch(url, {
    headers: { 'User-Agent': 'zeroone-indexnow/1.0' },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  return response.text();
};

const key = findIndexNowKey(
  await readdir(new URL('../../public/', import.meta.url)),
);
if (!key) throw new Error('public/ 에 IndexNow 키 파일이 없다');

const urls = await collectRecentSitemapUrls(fetchText, Date.now());
console.info(
  `[indexnow] ${new Date().toISOString()} 대상 ${urls.length}건${dryRun ? ' (dry-run, 전송 안 함)' : ''}`,
);

if (dryRun) {
  for (const url of urls) console.info(url);
} else if (urls.length > 0) {
  const response = await fetch(INDEXNOW_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(buildIndexNowPayload(key, urls)),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`IndexNow 전송 실패 ${response.status}`);
  console.info(`[indexnow] ${urls.length}건 전송, 응답 ${response.status}`);
}
