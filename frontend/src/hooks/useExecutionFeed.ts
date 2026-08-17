import { useCallback, useEffect, useRef, useState } from "react";

import { api, getAccessToken } from "@/lib/api";
import type { ExecutionEvent } from "@/types";

/** Poll-based execution feed. SSE support can be added later; polling keeps
 * the vertical slice robust without extra infra. */
export function useExecutionFeed(pollMs = 3000) {
  const [events, setEvents] = useState<ExecutionEvent[]>([]);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const refresh = useCallback(async () => {
    if (!getAccessToken()) return;
    try {
      const res = await api.get<{ data: ExecutionEvent[] }>(
        "/execution-events?limit=50",
      );
      setEvents(res.data);
    } catch {
      /* keep last state on transient errors */
    }
  }, []);

  useEffect(() => {
    refresh();
    timer.current = setInterval(refresh, pollMs);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [refresh, pollMs]);

  return { events, refresh };
}