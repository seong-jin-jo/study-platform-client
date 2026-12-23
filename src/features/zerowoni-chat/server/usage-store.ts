import { createHash } from 'node:crypto';

// 하루 사용량 카운터. 여러 서버 인스턴스가 같은 값을 보려면 공유 저장소가 필요하다.
// - REST 저장소(Upstash Redis REST 규격, Vercel KV 포함)의 환경변수가 있으면 그것을 쓴다.
// - 없으면 프로세스 메모리로 센다(인스턴스마다 따로 세므로 상한이 인스턴스 수만큼 느슨해진다).
// - 공유 저장소 호출이 실패하면 메모리 카운터로 이어 가서 대화가 멈추지 않게 한다.

export interface UsageStore {
  readonly kind: 'memory' | 'rest';
  get(key: string, day: string): Promise<number>;
  /** 하루 키를 1 올리고 올린 뒤의 값을 돌려준다(저장소에서 원자적). */
  increment(key: string, day: string): Promise<number>;
  decrement(key: string, day: string): Promise<void>;
}

interface Counter {
  day: string;
  count: number;
}

const MAX_KEYS = 20_000;

export class MemoryUsageStore implements UsageStore {
  public readonly kind = 'memory' as const;
  private readonly byKey = new Map<string, Counter>();

  public async get(key: string, day: string): Promise<number> {
    return this.peek(key, day);
  }

  public async increment(key: string, day: string): Promise<number> {
    const next = this.peek(key, day) + 1;
    if (this.byKey.size >= MAX_KEYS && !this.byKey.has(key)) this.sweep(day);
    this.byKey.set(key, { day, count: next });
    return next;
  }

  public async decrement(key: string, day: string): Promise<void> {
    const entry = this.byKey.get(key);
    if (entry && entry.day === day && entry.count > 0) entry.count -= 1;
  }

  private peek(key: string, day: string): number {
    const entry = this.byKey.get(key);
    return entry && entry.day === day ? entry.count : 0;
  }

  private sweep(day: string): void {
    for (const [key, entry] of this.byKey) {
      if (entry.day !== day) this.byKey.delete(key);
    }
    if (this.byKey.size >= MAX_KEYS) {
      const first = this.byKey.keys().next().value;
      if (first !== undefined) this.byKey.delete(first);
    }
  }
}

const REST_TIMEOUT_MS = 2_500;
const KEY_TTL_SECONDS = 2 * 24 * 60 * 60;

type FetchLike = typeof fetch;

export class RestUsageStore implements UsageStore {
  public readonly kind = 'rest' as const;

  private readonly url: string;
  private readonly token: string;
  private readonly fetchImpl: FetchLike;

  public constructor(url: string, token: string, fetchImpl: FetchLike = fetch) {
    this.url = url;
    this.token = token;
    this.fetchImpl = fetchImpl;
  }

  public async get(key: string, day: string): Promise<number> {
    const [result] = await this.run([['GET', this.name(key, day)]]);
    return Number(result ?? 0) || 0;
  }

  public async increment(key: string, day: string): Promise<number> {
    const name = this.name(key, day);
    const [count] = await this.run([
      ['INCR', name],
      ['EXPIRE', name, KEY_TTL_SECONDS],
    ]);
    return Number(count);
  }

  public async decrement(key: string, day: string): Promise<void> {
    const name = this.name(key, day);
    await this.run([
      ['DECR', name],
      ['EXPIRE', name, KEY_TTL_SECONDS],
    ]);
  }

  private name(key: string, day: string): string {
    return `zerowoni:${day}:${key}`;
  }

  private async run(
    commands: Array<Array<string | number>>,
  ): Promise<unknown[]> {
    const response = await this.fetchImpl(`${this.url}/pipeline`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(commands),
      cache: 'no-store',
      signal: AbortSignal.timeout(REST_TIMEOUT_MS),
    });
    if (!response.ok) throw new Error(`usage store status ${response.status}`);
    const body = (await response.json()) as Array<{
      result?: unknown;
      error?: string;
    }>;
    return body.map((entry) => {
      if (entry.error) throw new Error('usage store command failed');
      return entry.result;
    });
  }
}

/**
 * 공유 저장소가 흔들리면 메모리 카운터로 이어 간다. 값이 어긋나는 것보다 멈추지 않는 쪽을 택한다.
 * 올리기가 메모리에서 이뤄진 자리는 되돌리기도 메모리에서 하도록 기억해 두어 공유 값이 음수가 되지 않게 한다.
 */
export class FallbackUsageStore implements UsageStore {
  public readonly kind = 'rest' as const;
  private readonly primary: UsageStore;
  private readonly fallback: UsageStore;
  private readonly pendingInFallback = new Map<string, number>();

  public constructor(primary: UsageStore, fallback: UsageStore) {
    this.primary = primary;
    this.fallback = fallback;
  }

  public get(key: string, day: string): Promise<number> {
    return this.primary.get(key, day).catch(() => this.fallback.get(key, day));
  }

  public async increment(key: string, day: string): Promise<number> {
    try {
      return await this.primary.increment(key, day);
    } catch {
      const slot = `${day}|${key}`;
      this.pendingInFallback.set(
        slot,
        (this.pendingInFallback.get(slot) ?? 0) + 1,
      );
      return this.fallback.increment(key, day);
    }
  }

  public async decrement(key: string, day: string): Promise<void> {
    const slot = `${day}|${key}`;
    const pending = this.pendingInFallback.get(slot) ?? 0;
    if (pending > 0) {
      if (pending === 1) this.pendingInFallback.delete(slot);
      else this.pendingInFallback.set(slot, pending - 1);
      await this.fallback.decrement(key, day);
      return;
    }
    await this.primary.decrement(key, day).catch(() => undefined);
  }
}

export const createUsageStore = (
  env: Record<string, string | undefined> = process.env,
): UsageStore => {
  const url = (env.UPSTASH_REDIS_REST_URL ?? env.KV_REST_API_URL)?.trim();
  const token = (env.UPSTASH_REDIS_REST_TOKEN ?? env.KV_REST_API_TOKEN)?.trim();
  if (url && token) {
    return new FallbackUsageStore(
      new RestUsageStore(url.replace(/\/$/, ''), token),
      new MemoryUsageStore(),
    );
  }
  return new MemoryUsageStore();
};

/** 같은 프로세스에서 한 번만 만든다(환경변수는 첫 호출 때 읽는다). */
let shared: UsageStore | undefined;
export const getSharedUsageStore = (): UsageStore => {
  shared ??= createUsageStore();
  return shared;
};

/** IP 같은 개인정보는 저장소 키에 그대로 넣지 않는다. */
export const hashKeyPart = (value: string): string =>
  createHash('sha256').update(value).digest('hex').slice(0, 16);
