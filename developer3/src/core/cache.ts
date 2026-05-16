interface CacheEntry {
  value: any;
  expiry: number;
}

const store = new Map<string, CacheEntry>();
const DEFAULT_TTL = 60_000; // 1분

export function cacheGet(key: string): any | null {
  const entry = store.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiry) {
    store.delete(key);
    return null;
  }
  return entry.value;
}

export function cacheSet(key: string, value: any, ttl: number = DEFAULT_TTL): void {
  store.set(key, {
    value,
    expiry: Date.now() + ttl,
  });
}

export function cacheClear(): void {
  store.clear();
}
