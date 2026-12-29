/**
 * Serverless-safe in-memory TTL cache with singleflight request coalescing
 * and stale-while-error resilience for read-heavy catalogs and landing data.
 */

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
  staleUntil: number;
  fetchedAt: number;
}

interface CacheState {
  entries: Map<string, CacheEntry<unknown>>;
  inflight: Map<string, Promise<unknown>>;
  hits: number;
  misses: number;
  staleHits: number;
  coalesced: number;
}

const MAX_CACHE_ENTRIES = 400;

const globalForCache = globalThis as unknown as {
  __kutubServerCache?: CacheState;
};

function getState(): CacheState {
  if (!globalForCache.__kutubServerCache) {
    globalForCache.__kutubServerCache = {
      entries: new Map(),
      inflight: new Map(),
      hits: 0,
      misses: 0,
      staleHits: 0,
      coalesced: 0,
    };
  }
  return globalForCache.__kutubServerCache;
}

function evictOverflowIfNeeded(state: CacheState): void {
  if (state.entries.size < MAX_CACHE_ENTRIES) return;
  const now = Date.now();
  for (const [key, entry] of state.entries.entries()) {
    if (now > entry.staleUntil) {
      state.entries.delete(key);
    }
  }
  while (state.entries.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = state.entries.keys().next().value;
    if (!oldestKey) break;
    state.entries.delete(oldestKey);
  }
}

export interface CachedFetchOptions {
  staleTtlMs?: number;
  bypassCache?: boolean;
}

/**
 * Resolves cached data or executes `fetcher` once per concurrent miss wave.
 * Falls back to stale cached data if the upstream fetcher fails transiently.
 */
export async function cachedFetch<T>(
  key: string,
  ttlMs: number,
  fetcher: () => Promise<T>,
  options?: CachedFetchOptions
): Promise<T> {
  const state = getState();
  const now = Date.now();
  const existing = state.entries.get(key) as CacheEntry<T> | undefined;

  if (!options?.bypassCache && existing && now <= existing.expiresAt) {
    state.hits += 1;
    return existing.value;
  }

  const running = state.inflight.get(key) as Promise<T> | undefined;
  if (running) {
    state.coalesced += 1;
    return running;
  }

  state.misses += 1;
  const staleWindowMs = Math.max(ttlMs, options?.staleTtlMs ?? ttlMs * 5);

  const work = (async (): Promise<T> => {
    try {
      const value = await fetcher();
      evictOverflowIfNeeded(state);
      const completedAt = Date.now();
      state.entries.set(key, {
        value,
        expiresAt: completedAt + ttlMs,
        staleUntil: completedAt + staleWindowMs,
        fetchedAt: completedAt,
      });
      return value;
    } catch (err) {
      if (existing && Date.now() <= existing.staleUntil) {
        state.staleHits += 1;
        console.warn(`[cache] Serving stale entry for "${key}" after upstream error.`);
        return existing.value;
      }
      throw err;
    } finally {
      state.inflight.delete(key);
    }
  })();

  state.inflight.set(key, work);
  return work;
}

export function invalidateCache(keyOrPrefix?: string): number {
  const state = getState();
  if (!keyOrPrefix) {
    const count = state.entries.size;
    state.entries.clear();
    return count;
  }

  let removed = 0;
  for (const key of state.entries.keys()) {
    if (key === keyOrPrefix || key.startsWith(keyOrPrefix)) {
      state.entries.delete(key);
      removed += 1;
    }
  }
  return removed;
}

export function getCacheStats(): {
  entryCount: number;
  inflightCount: number;
  hits: number;
  misses: number;
  staleHits: number;
  coalesced: number;
} {
  const state = getState();
  return {
    entryCount: state.entries.size,
    inflightCount: state.inflight.size,
    hits: state.hits,
    misses: state.misses,
    staleHits: state.staleHits,
    coalesced: state.coalesced,
  };
}
