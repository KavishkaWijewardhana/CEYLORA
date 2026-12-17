import zlib from 'node:zlib';

const COMPRESSIBLE_TYPES = /json|text|javascript|xml|svg/i;
const MIN_COMPRESS_BYTES = 1024;

/**
 * Lightweight zero-dependency HTTP response compression middleware (Brotli / Gzip / Deflate).
 * Dramatically reduces JSON payload transfer time for MongoDB-backed API responses.
 */
export default function compressionMiddleware(req, res, next) {
  if (req.method === 'HEAD') {
    return next();
  }

  const acceptEncoding = String(req.headers['accept-encoding'] || '');
  const supportsBr = acceptEncoding.includes('br');
  const supportsGzip = acceptEncoding.includes('gzip');
  const supportsDeflate = acceptEncoding.includes('deflate');

  if (!supportsBr && !supportsGzip && !supportsDeflate) {
    return next();
  }

  const originalJson = res.json.bind(res);
  const originalSend = res.send.bind(res);

  const sendCompressed = (body, fallback) => {
    if (res.headersSent || res.getHeader('Content-Encoding')) {
      return fallback(body);
    }

    let buffer;
    if (Buffer.isBuffer(body)) {
      buffer = body;
    } else if (typeof body === 'string') {
      buffer = Buffer.from(body, 'utf8');
    } else {
      return fallback(body);
    }

    const contentType = String(res.getHeader('Content-Type') || 'application/json');
    if (buffer.length < MIN_COMPRESS_BYTES || !COMPRESSIBLE_TYPES.test(contentType)) {
      return fallback(body);
    }

    const encode = supportsBr
      ? { encoding: 'br', fn: (buf, cb) => zlib.brotliCompress(buf, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 4 } }, cb) }
      : supportsGzip
      ? { encoding: 'gzip', fn: (buf, cb) => zlib.gzip(buf, { level: 6 }, cb) }
      : { encoding: 'deflate', fn: (buf, cb) => zlib.deflate(buf, { level: 6 }, cb) };

    encode.fn(buffer, (err, compressed) => {
      if (err || res.headersSent) {
        return fallback(body);
      }

      res.setHeader('Content-Encoding', encode.encoding);
      res.setHeader('Vary', 'Accept-Encoding');
      res.setHeader('Content-Length', String(compressed.length));
      return originalSend(compressed);
    });

    return res;
  };

  res.json = (data) => {
    if (!res.getHeader('Content-Type')) {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
    }
    const serialized = JSON.stringify(data);
    return sendCompressed(serialized, () => originalJson(data));
  };

  return next();
}
