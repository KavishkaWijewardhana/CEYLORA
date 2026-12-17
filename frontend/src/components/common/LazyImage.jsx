import { useEffect, useRef, useState } from 'react';

const DEFAULT_FALLBACK =
  'https://images.unsplash.com/photo-1588598198321-9735fd52455b?auto=format&fit=crop&w=800&q=75';

/**
 * Optimizes Cloudinary and Unsplash URLs for fast sub-second loading
 * (automatic WebP/AVIF format, quality tuning, and bounded display width).
 */
export function optimizeImageUrl(url, maxWidth = 800) {
  if (!url || typeof url !== 'string') return '';

  // Cloudinary transformation injection
  if (url.includes('res.cloudinary.com') && url.includes('/upload/')) {
    if (/\/upload\/[^/]*(f_auto|q_auto|w_)/.test(url)) {
      return url;
    }
    return url.replace('/upload/', `/upload/f_auto,q_auto,w_${maxWidth},c_limit/`);
  }

  // Unsplash optimization
  if (url.includes('images.unsplash.com')) {
    try {
      const parsed = new URL(url);
      if (!parsed.searchParams.has('auto')) parsed.searchParams.set('auto', 'format');
      if (!parsed.searchParams.has('q')) parsed.searchParams.set('q', '75');
      const existingW = Number(parsed.searchParams.get('w'));
      if (!existingW || existingW > maxWidth) {
        parsed.searchParams.set('w', String(maxWidth));
      }
      return parsed.toString();
    } catch {
      return url;
    }
  }

  return url;
}

/**
 * Progressive lazy-loaded image with IntersectionObserver, shimmer placeholder,
 * async decoding, automatic CDN sizing, and fallback handling.
 */
export default function LazyImage({
  src,
  alt = '',
  className = '',
  wrapperClassName = '',
  fallbackSrc = DEFAULT_FALLBACK,
  priority = false,
  maxWidth = 800,
  rootMargin = '240px 0px',
  ...rest
}) {
  const containerRef = useRef(null);
  const [shouldLoad, setShouldLoad] = useState(priority);
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);

  const optimizedSrc = optimizeImageUrl(errored ? fallbackSrc : src || fallbackSrc, maxWidth);

  useEffect(() => {
    setErrored(false);
    setLoaded(false);
  }, [src]);

  useEffect(() => {
    if (priority || shouldLoad) return undefined;

    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setShouldLoad(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [priority, shouldLoad, rootMargin]);

  return (
    <span
      ref={containerRef}
      className={`relative block overflow-hidden bg-sand-200/70 ${wrapperClassName}`}
    >
      {!loaded && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 animate-pulse bg-gradient-to-r from-sand-200/80 via-ivory-100/90 to-sand-200/80"
        />
      )}
      {shouldLoad && (
        <img
          src={optimizedSrc}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={priority ? 'high' : 'auto'}
          onLoad={() => setLoaded(true)}
          onError={() => {
            if (!errored && fallbackSrc && optimizedSrc !== fallbackSrc) {
              setErrored(true);
            } else {
              setLoaded(true);
            }
          }}
          className={`${className} transition-opacity duration-300 ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
          {...rest}
        />
      )}
    </span>
  );
}
