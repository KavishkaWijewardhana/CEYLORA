import { useCallback, useEffect, useRef, useState } from 'react';
import api, { peekApiResponse } from '../services/api';

/**
 * Sub-second lazy data-fetching hook with synchronous cache-first initialization,
 * AbortController cancellation, optional text-input debounce, and stale-while-revalidate.
 */
export function useLazyQuery(url, params = {}, options = {}) {
  const {
    enabled = true,
    debounceMs = 0,
    select = (res) => res,
    onSuccess,
  } = options;

  const paramsKey = JSON.stringify(params || {});
  const initialCached = enabled && url ? peekApiResponse(url, params) : null;

  const [data, setData] = useState(() => (initialCached ? select(initialCached) : null));
  const [loading, setLoading] = useState(() => Boolean(enabled && url && !initialCached));
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState('');

  const isFirstMountRef = useRef(true);
  const selectRef = useRef(select);
  const onSuccessRef = useRef(onSuccess);
  selectRef.current = select;
  onSuccessRef.current = onSuccess;

  const fetchNow = useCallback(
    async ({ forceRefresh = false, signal } = {}) => {
      if (!enabled || !url) return null;

      const parsedParams = JSON.parse(paramsKey);
      const cached = !forceRefresh ? peekApiResponse(url, parsedParams) : null;

      if (cached) {
        const selected = selectRef.current(cached);
        setData(selected);
        setLoading(false);
        setError('');
      } else {
        setLoading(true);
      }

      setIsRefreshing(Boolean(cached));

      try {
        const response = await api.get(url, {
          params: parsedParams,
          forceRefresh,
          signal,
        });
        const selected = selectRef.current(response.data);
        setData(selected);
        setError('');
        onSuccessRef.current?.(selected);
        return selected;
      } catch (err) {
        if (err?.code === 'ERR_CANCELED' || err?.name === 'CanceledError') {
          return null;
        }
        setError(err?.friendlyMessage || 'Failed to load data from server.');
        return null;
      } finally {
        setLoading(false);
        setIsRefreshing(false);
      }
    },
    [enabled, url, paramsKey]
  );

  useEffect(() => {
    if (!enabled || !url) return undefined;

    const controller = new AbortController();
    // Never delay initial mount; only debounce subsequent filter typing updates
    const delay = isFirstMountRef.current ? 0 : debounceMs;
    isFirstMountRef.current = false;

    if (delay > 0) {
      const timer = setTimeout(() => {
        fetchNow({ signal: controller.signal });
      }, delay);
      return () => {
        clearTimeout(timer);
        controller.abort();
      };
    }

    fetchNow({ signal: controller.signal });
    return () => controller.abort();
  }, [enabled, url, paramsKey, debounceMs, fetchNow]);

  const refetch = useCallback(() => fetchNow({ forceRefresh: true }), [fetchNow]);

  return {
    data,
    loading,
    isRefreshing,
    error,
    refetch,
  };
}

export default useLazyQuery;
