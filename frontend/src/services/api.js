import axios from 'axios';
import {
  buildApiCacheKey,
  clearAllApiCache,
  getCachePolicy,
  getInFlight,
  invalidateApiCache,
  peekCache,
  setCache,
  setInFlight,
} from '../utils/apiCache';

export const AUTH_TOKEN_KEY = 'ceylon_escape_token';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(AUTH_TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const getInvalidationPrefixesForUrl = (url = '') => {
  const path = String(url);
  if (path.includes('/destinations')) return ['/destinations', '/public/home', '/admin'];
  if (path.includes('/hotels') || path.includes('/rooms')) {
    return ['/hotels', '/rooms', '/destinations', '/public/home', '/admin'];
  }
  if (path.includes('/guides')) return ['/guides', '/destinations', '/public/home', '/admin'];
  if (path.includes('/reviews')) {
    return ['/reviews', '/destinations', '/hotels', '/guides', '/public/home', '/admin'];
  }
  if (path.includes('/hotel-bookings') || path.includes('/guide-bookings')) {
    return ['/hotel-bookings', '/guide-bookings', '/admin', '/notifications'];
  }
  if (path.includes('/favourites')) return ['/favourites'];
  if (path.includes('/notifications')) return ['/notifications'];
  if (path.includes('/admin') || path.includes('/auth/')) return []; // Clear all
  return [];
};

api.interceptors.response.use(
  (response) => {
    const method = (response.config?.method || 'get').toLowerCase();
    if (['post', 'put', 'patch', 'delete'].includes(method)) {
      const prefixes = getInvalidationPrefixesForUrl(response.config?.url);
      invalidateApiCache(prefixes);
    }
    return response;
  },
  (error) => {
    if (axios.isCancel(error) || error.code === 'ERR_CANCELED') {
      return Promise.reject(error);
    }

    const message =
      error.response?.data?.message ||
      error.message ||
      'An unexpected network error occurred';

    return Promise.reject({
      ...error,
      friendlyMessage: message,
      statusCode: error.response?.status || 500,
    });
  }
);

// Wrap api.get with instant SWR caching + in-flight request deduplication
const rawGet = api.get.bind(api);

api.get = (url, config = {}) => {
  const { skipCache = false, forceRefresh = false, ...axiosConfig } = config || {};
  const policy = getCachePolicy(url);

  if (skipCache || !policy.cacheable) {
    return rawGet(url, axiosConfig);
  }

  const key = buildApiCacheKey(url, axiosConfig.params);

  if (!forceRefresh) {
    const cached = peekCache(key);
    if (cached) {
      // Stale-while-revalidate: return cached payload immediately, refresh quietly in background
      if (cached.isStale && !getInFlight(key)) {
        const bgPromise = rawGet(url, axiosConfig)
          .then((res) => {
            setCache(key, { data: res.data, status: res.status }, policy);
            return res;
          })
          .catch(() => null);
        setInFlight(key, bgPromise);
      }
      return Promise.resolve({
        data: cached.response.data,
        status: cached.response.status || 200,
        fromCache: true,
      });
    }
  }

  // Deduplicate concurrent identical requests (e.g., hover prefetch + mount)
  const existingPromise = getInFlight(key);
  if (existingPromise && !axiosConfig.signal) {
    return existingPromise;
  }

  const requestPromise = rawGet(url, axiosConfig).then((res) => {
    setCache(key, { data: res.data, status: res.status }, policy);
    return res;
  });

  if (!axiosConfig.signal) {
    setInFlight(key, requestPromise);
  }

  return requestPromise;
};

/**
 * Synchronously checks if a cached response payload already exists for (url, params).
 */
export function peekApiResponse(url, params = {}) {
  const key = buildApiCacheKey(url, params);
  const hit = peekCache(key);
  return hit ? hit.response.data : null;
}

/**
 * Triggers a low-priority background prefetch into the API cache without throwing errors.
 */
export function prefetchApi(url, params = {}) {
  const policy = getCachePolicy(url);
  if (!policy.cacheable) return;
  const key = buildApiCacheKey(url, params);
  const cached = peekCache(key);
  if (cached?.isFresh || getInFlight(key)) return;

  api.get(url, { params }).catch(() => {
    // Silently ignore prefetch failures
  });
}

export { clearAllApiCache, invalidateApiCache };
export default api;
