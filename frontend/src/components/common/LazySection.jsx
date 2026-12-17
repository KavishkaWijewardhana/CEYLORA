import { Suspense, useEffect, useRef, useState } from 'react';

/**
 * Viewport-aware lazy section wrapper powered by IntersectionObserver.
 * Defers mounting heavy below-the-fold sections (and any React.lazy children inside them)
 * until the user scrolls within `rootMargin` of the section, preserving smooth scroll and zero CLS.
 */
export default function LazySection({
  children,
  fallback = null,
  rootMargin = '280px 0px',
  minHeight = '180px',
  className = '',
  id,
}) {
  const hostRef = useRef(null);
  const [visible, setVisible] = useState(
    () => typeof window === 'undefined' || typeof IntersectionObserver === 'undefined'
  );

  useEffect(() => {
    if (visible) return undefined;
    const node = hostRef.current;
    if (!node) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [visible, rootMargin]);

  return (
    <div
      ref={hostRef}
      id={id}
      className={className}
      style={visible ? undefined : { minHeight }}
    >
      {visible ? <Suspense fallback={fallback}>{children}</Suspense> : fallback}
    </div>
  );
}
