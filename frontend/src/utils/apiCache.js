const STORAGE_PREFIX = 'ceylora_cache_v1:';
const MAX_MEMORY_ENTRIES = 250;

const memoryCache = new Map();
const inFlightRequests = new Map();

/**
 * Produces a deterministic cache key from URL and query params.
 */
export function buildApiCacheKey(url, params = {}) {
  const normalizedUrl = String(url || '').trim();
  if (!params || typeof params !== 'object') {
    return normalizedUrl;
  }

  const entries = Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .sort(([a], [b]) => a.localeCompare(b));

  if (entries.length === 0) {
    return normalizedUrl;
  }

  const query = entries
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
    .join('&');

  return normalizedUrl.includes('?') ? `${normalizedUrl}&${query}` : `${normalizedUrl}?${query}`;
}

/**
 * Determines caching policy for a given API path.
 */
export function getCachePolicy(url = '') {
  const path = String(url);

  // Never cache live availability checks or auth session verification
  if (
    path.includes('/auth/') ||
    path.includes('/availability') ||
    path.includes('/health')
  ) {
    return { cacheable: false, persist: false, ttlMs: 0, staleMs: 0 };
  }

  // Public catalog endpoints: aggressive SWR + sessionStorage persistence
  const isPrivatePartnerPath =
    path.includes('/owner/') || path.includes('/me/') || path.includes('/my-');

  if (
    !isPrivatePartnerPath &&
    (path.startsWith('/public/') ||
      path.startsWith('/destinations') ||
      path.startsWith('/hotels') ||
      path.startsWith('/guides') ||
      path.startsWith('/reviews'))
  ) {
    return {
      cacheable: true,
      persist: true,
      ttlMs: 45_000, // Fresh for 45s
      staleMs: 5 * 60_000, // Instant stale-while-revalidate up to 5 min
    };
  }

  // Authenticated dashboards/lists: short in-memory cache only (never sessionStorage)
  return {
    cacheable: true,
    persist: false,
    ttlMs: 15_000,
    staleMs: 60_000,
  };
}

const enforceMemoryLimit = () => {
  while (memoryCache.size > MAX_MEMORY_ENTRIES) {
    const oldest = memoryCache.keys().next().value;
    if (oldest === undefined) break;
    memoryCache.delete(oldest);
  }
};

const readFromSession = (key) => {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return null;
    const raw = window.sessionStorage.getItem(`${STORAGE_PREFIX}${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.savedAt !== 'number') return null;
    return parsed;
  } catch {
    return null;
  }
};

const writeToSession = (key, entry) => {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return;
    window.sessionStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(entry));
  } catch {
    // Ignore storage quota errors
  }
};

/**
 * Peeks the cache synchronously for instant (<1ms) initial render.
 */
export function peekCache(key) {
  const now = Date.now();
  let entry = memoryCache.get(key);

  if (!entry) {
    const stored = readFromSession(key);
    if (stored) {
      entry = stored;
      memoryCache.set(key, entry);
      enforceMemoryLimit();
    }
  }

  if (!entry) {
    return null;
  }

  const age = now - entry.savedAt;
  if (age > entry.staleMs) {
    memoryCache.delete(key);
    return null;
  }

  return {
    response: entry.response,
    isFresh: age <= entry.ttlMs,
    isStale: age > entry.ttlMs,
  };
}

export function setCache(key, response, policy) {
  const entry = {
    response,
    savedAt: Date.now(),
    ttlMs: policy.ttlMs,
    staleMs: policy.staleMs,
  };

  memoryCache.set(key, entry);
  enforceMemoryLimit();

  if (policy.persist) {
    writeToSession(key, entry);
  }
}

export function getInFlight(key) {
  return inFlightRequests.get(key) || null;
}

export function setInFlight(key, promise) {
  inFlightRequests.set(key, promise);
  promise.finally(() => {
    if (inFlightRequests.get(key) === promise) {
      inFlightRequests.delete(key);
    }
  });
}

/**
 * Invalidates cached entries whose keys include any of the given prefixes.
 * If prefixes is empty, clears the entire cache.
 */
export function invalidateApiCache(prefixes = []) {
  const clearAll = !prefixes || prefixes.length === 0;

  if (clearAll) {
    memoryCache.clear();
  } else {
    for (const key of memoryCache.keys()) {
      if (prefixes.some((prefix) => key.includes(prefix))) {
        memoryCache.delete(key);
      }
    }
  }

  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return;
    const keysToRemove = [];
    for (let i = 0; i < window.sessionStorage.length; i += 1) {
      const storageKey = window.sessionStorage.key(i);
      if (!storageKey || !storageKey.startsWith(STORAGE_PREFIX)) continue;
      const cacheKey = storageKey.slice(STORAGE_PREFIX.length);
      if (clearAll || prefixes.some((prefix) => cacheKey.includes(prefix))) {
        keysToRemove.push(storageKey);
      }
    }
    keysToRemove.forEach((k) => window.sessionStorage.removeItem(k));
  } catch {
    // Ignore storage access issues
  }
}

export function clearAllApiCache() {
  invalidateApiCache([]);
  inFlightRequests.clear();
}
