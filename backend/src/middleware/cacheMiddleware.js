import crypto from 'node:crypto';

const MAX_CACHE_ENTRIES = 400;
const responseCache = new Map();

/**
 * Evicts oldest entries if cache grows beyond MAX_CACHE_ENTRIES (FIFO/LRU-light).
 */
const enforceLimit = () => {
  while (responseCache.size > MAX_CACHE_ENTRIES) {
    const oldestKey = responseCache.keys().next().value;
    if (oldestKey === undefined) break;
    responseCache.delete(oldestKey);
  }
};

/**
 * Generates a normalized cache key for a GET request.
 */
const buildCacheKey = (req) => {
  const url = req.originalUrl || req.url;
  return `GET:${url}`;
};

/**
 * Clears all cached entries matching any of the given URL prefixes (or all entries if omitted).
 */
export const invalidateCache = (prefixes = []) => {
  if (!prefixes || prefixes.length === 0) {
    responseCache.clear();
    return;
  }

  for (const key of responseCache.keys()) {
    if (prefixes.some((prefix) => key.includes(prefix))) {
      responseCache.delete(key);
    }
  }
};

/**
 * Express middleware that caches JSON GET responses in memory for `ttlSeconds`
 * and sends ETag + Cache-Control headers for instant (<5ms) repeat database reads.
 *
 * @param {object} options
 * @param {number} [options.ttlSeconds=30] - In-memory TTL in seconds
 * @param {number} [options.swrSeconds=60] - Client stale-while-revalidate window
 */
export const cacheResponse = ({ ttlSeconds = 30, swrSeconds = 60 } = {}) => {
  const ttlMs = ttlSeconds * 1000;

  return (req, res, next) => {
    if (req.method !== 'GET') {
      return next();
    }

    // Never cache authenticated user-specific endpoints via public cache middleware
    if (req.headers.authorization && req.originalUrl.includes('/owner/')) {
      return next();
    }

    const key = buildCacheKey(req);
    const cached = responseCache.get(key);
    const now = Date.now();

    if (cached && cached.expiresAt > now) {
      // Refresh LRU position
      responseCache.delete(key);
      responseCache.set(key, cached);

      res.setHeader('X-Cache', 'HIT');
      res.setHeader('ETag', cached.etag);
      res.setHeader(
        'Cache-Control',
        `public, max-age=${ttlSeconds}, stale-while-revalidate=${swrSeconds}`
      );

      if (req.headers['if-none-match'] === cached.etag) {
        return res.status(304).end();
      }

      return res.status(cached.statusCode).json(cached.payload);
    }

    if (cached) {
      responseCache.delete(key);
    }

    const originalJson = res.json.bind(res);
    res.json = (payload) => {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        try {
          const serialized = JSON.stringify(payload);
          const etag = `"${crypto.createHash('md5').update(serialized).digest('hex')}"`;

          responseCache.set(key, {
            statusCode: res.statusCode,
            payload,
            etag,
            expiresAt: Date.now() + ttlMs,
          });
          enforceLimit();

          if (!res.headersSent) {
            res.setHeader('X-Cache', 'MISS');
            res.setHeader('ETag', etag);
            res.setHeader(
              'Cache-Control',
              `public, max-age=${ttlSeconds}, stale-while-revalidate=${swrSeconds}`
            );
          }
        } catch {
          // Skip caching if payload cannot be serialized
        }
      }

      return originalJson(payload);
    };

    return next();
  };
};

/**
 * Middleware that automatically invalidates related public GET caches whenever
 * a mutating request (POST/PUT/PATCH/DELETE) succeeds.
 */
export const autoInvalidateOnMutation = (req, res, next) => {
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
    res.on('finish', () => {
      if (res.statusCode >= 200 && res.statusCode < 400) {
        const url = req.originalUrl || '';
        if (url.includes('/destinations')) {
          invalidateCache(['/api/destinations', '/api/public/home']);
        } else if (url.includes('/hotels') || url.includes('/rooms')) {
          invalidateCache(['/api/hotels', '/api/destinations', '/api/public/home']);
        } else if (url.includes('/guides')) {
          invalidateCache(['/api/guides', '/api/destinations', '/api/public/home']);
        } else if (url.includes('/reviews')) {
          invalidateCache([
            '/api/reviews',
            '/api/destinations',
            '/api/hotels',
            '/api/guides',
            '/api/public/home',
          ]);
        } else if (url.includes('/admin')) {
          invalidateCache();
        }
      }
    });
  }
  return next();
};
