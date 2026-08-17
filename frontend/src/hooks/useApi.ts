import { useState, useCallback, useEffect } from "react";

interface AsyncState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

export function useApi<T>(fetcher: () => Promise<T>) {
  const [state, setState] = useState<AsyncState<T>>({
    data: null,
    loading: true,
    error: null,
  });

  const run = useCallback(
    async (showLoading = true) => {
      if (showLoading) setState((s) => ({ ...s, loading: true, error: null }));
      try {
        const data = await fetcher();
        setState({ data, loading: false, error: null });
        return data;
      } catch (e) {
        const message = e instanceof Error ? e.message : "An error occurred";
        setState({ data: null, loading: false, error: message });
        return null;
      }
    },
    [fetcher],
  );

  useEffect(() => {
    run(true);
  }, []);

  return { ...state, run };
}