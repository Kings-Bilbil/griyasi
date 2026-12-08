export interface CachedMedia {
  data: Buffer;
  mimeType: string;
  size: number;
}

const MAX_CACHE_BYTES = 32 * 1024 * 1024; // 32 MB (~3% of 1 GB container RAM)
const MAX_ENTRY_BYTES = 5 * 1024 * 1024;

interface MediaCacheStore {
  entries: Map<string, CachedMedia>;
  inFlight: Map<string, Promise<CachedMedia | null>>;
  totalBytes: number;
}

const globalForMediaCache = globalThis as unknown as {
  griyasiMediaCache?: MediaCacheStore;
};

const store: MediaCacheStore =
  globalForMediaCache.griyasiMediaCache ??
  (globalForMediaCache.griyasiMediaCache = {
    entries: new Map<string, CachedMedia>(),
    inFlight: new Map<string, Promise<CachedMedia | null>>(),
    totalBytes: 0,
  });

function normalizeKey(filename: string): string {
  return filename.toLowerCase();
}

export function getCachedMedia(filename: string): CachedMedia | null {
  const key = normalizeKey(filename);
  const hit = store.entries.get(key);
  if (!hit) return null;

  // Refresh LRU recency
  store.entries.delete(key);
  store.entries.set(key, hit);
  return hit;
}

export function setCachedMedia(
  filename: string,
  data: Buffer,
  mimeType: string
): void {
  const size = data.length;
  if (size <= 0 || size > MAX_ENTRY_BYTES) return;

  const key = normalizeKey(filename);
  const existing = store.entries.get(key);
  if (existing) {
    store.totalBytes -= existing.size;
    store.entries.delete(key);
  }

  while (store.totalBytes + size > MAX_CACHE_BYTES && store.entries.size > 0) {
    const oldestKey = store.entries.keys().next().value;
    if (!oldestKey) break;
    const oldest = store.entries.get(oldestKey);
    store.entries.delete(oldestKey);
    if (oldest) {
      store.totalBytes -= oldest.size;
    }
  }

  store.entries.set(key, { data, mimeType, size });
  store.totalBytes += size;
}

export function deleteCachedMedia(filename: string): void {
  const key = normalizeKey(filename);
  const existing = store.entries.get(key);
  if (existing) {
    store.totalBytes -= existing.size;
    store.entries.delete(key);
  }
}

export async function getOrLoadMedia(
  filename: string,
  loader: () => Promise<CachedMedia | null>
): Promise<CachedMedia | null> {
  const cached = getCachedMedia(filename);
  if (cached) return cached;

  const key = normalizeKey(filename);
  const pending = store.inFlight.get(key);
  if (pending) return pending;

  const promise = loader()
    .then((loaded) => {
      if (loaded) {
        setCachedMedia(key, loaded.data, loaded.mimeType);
      }
      return loaded;
    })
    .finally(() => {
      store.inFlight.delete(key);
    });

  store.inFlight.set(key, promise);
  return promise;
}
