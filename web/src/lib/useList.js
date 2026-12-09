import { useCallback, useState } from 'react';
import { api } from './api';
import { useFetch } from './hooks';

/** Paginated list state for public listing pages. */
export function useList(endpoint, initialParams = {}) {
  const [params, setParams] = useState({ page: 1, ...initialParams });
  const key = JSON.stringify(params);
  const { data, loading, error } = useFetch(
    () => api.get(endpoint, params),
    [endpoint, key],
    { items: [], total: 0 },
  );

  const update = useCallback((patch) => {
    setParams((prev) => ({ ...prev, ...patch, page: patch.page ?? 1 }));
  }, []);

  const setPage = useCallback((page) => {
    setParams((prev) => ({ ...prev, page }));
  }, []);

  return {
    items: data?.items || [],
    total: data?.total || 0,
    loading,
    error,
    params,
    update,
    setPage,
  };
}
