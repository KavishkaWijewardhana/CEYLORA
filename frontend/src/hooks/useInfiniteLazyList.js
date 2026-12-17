import { useCallback, useEffect, useRef, useState } from 'react';
import api, { peekApiResponse } from '../services/api';

/**
 * Progressive / infinite lazy-loading hook powered by IntersectionObserver.
 * Loads fast small batches from MongoDB (default 9 items) so initial paint is well under 1s,
 * and seamlessly streams additional pages as the user scrolls down.
 */
export function useInfiniteLazyList(url, baseParams = {}, { pageSize = 9, rootMargin = '320px' } = {}) {
  const baseKey = JSON.stringify(baseParams || {});

  const initialCache = peekApiResponse(url, { ...baseParams, page: 1, limit: pageSize });
  const [items, setItems] = useState(() => initialCache?.data?.items || []);
  const [pagination, setPagination] = useState(() => initialCache?.pagination || null);
  const [loading, setLoading] = useState(() => !initialCache);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');

  const pageRef = useRef(1);
  const hasMoreRef = useRef(Boolean(initialCache?.pagination?.hasNextPage ?? true));
  const loadingMoreRef = useRef(false);
  const sentinelRef = useRef(null);

  const loadPage = useCallback(
    async (targetPage, { replace = false } = {}) => {
      const parsedBase = JSON.parse(baseKey);
      const queryParams = { ...parsedBase, page: targetPage, limit: pageSize };

      if (replace) {
        const cached = peekApiResponse(url, queryParams);
        if (cached) {
          setItems(cached.data?.items || []);
          setPagination(cached.pagination || null);
          hasMoreRef.current = Boolean(cached.pagination?.hasNextPage);
          setLoading(false);
        } else {
          setLoading(true);
        }
      } else {
        if (loadingMoreRef.current || !hasMoreRef.current) return;
        loadingMoreRef.current = true;
        setLoadingMore(true);
      }

      try {
        const res = await api.get(url, { params: queryParams });
        const nextItems = res.data?.data?.items || [];
        const nextPagination = res.data?.pagination || null;

        setItems((prev) => {
          if (replace) return nextItems;
          const existingIds = new Set(prev.map((item) => item._id));
          const deduped = nextItems.filter((item) => !existingIds.has(item._id));
          return [...prev, ...deduped];
        });
        setPagination(nextPagination);
        pageRef.current = targetPage;
        hasMoreRef.current = Boolean(nextPagination?.hasNextPage);
        setError('');
      } catch (err) {
        setError(err?.friendlyMessage || 'Failed to load items.');
      } finally {
        setLoading(false);
        setLoadingMore(false);
        loadingMoreRef.current = false;
      }
    },
    [url, baseKey, pageSize]
  );

  // Reset and fetch page 1 when filters change
  useEffect(() => {
    pageRef.current = 1;
    hasMoreRef.current = true;
    loadPage(1, { replace: true });
  }, [loadPage]);

  // Trigger next page load when the bottom sentinel scrolls near the viewport
  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && hasMoreRef.current && !loadingMoreRef.current && !loading) {
          loadPage(pageRef.current + 1, { replace: false });
        }
      },
      { rootMargin }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [loadPage, loading, rootMargin]);

  const loadMore = useCallback(() => {
    if (hasMoreRef.current && !loadingMoreRef.current) {
      loadPage(pageRef.current + 1, { replace: false });
    }
  }, [loadPage]);

  return {
    items,
    pagination,
    loading,
    loadingMore,
    hasMore: Boolean(pagination?.hasNextPage),
    error,
    sentinelRef,
    loadMore,
  };
}

export default useInfiniteLazyList;
