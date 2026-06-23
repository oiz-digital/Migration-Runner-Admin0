import { useRef, useCallback } from "react";

/** Returns a throttled callback — fires immediately then ignores calls for `limit` ms. */
export function useThrottle<T extends (...args: unknown[]) => unknown>(
  callback: T,
  limit = 100,
): (...args: Parameters<T>) => void {
  const lastRun = useRef(0);
  const callbackRef = useRef(callback);
  callbackRef.current = callback;
  return useCallback((...args: Parameters<T>) => {
    const now = Date.now();
    if (now - lastRun.current >= limit) {
      lastRun.current = now;
      callbackRef.current(...args);
    }
  }, [limit]);
}
