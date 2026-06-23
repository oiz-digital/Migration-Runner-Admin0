import { useRef, useEffect, useCallback } from "react";

/**
 * useAbortController — provides an AbortSignal that auto-cancels on unmount
 * and re-cancels when `abort()` is called manually.
 * Prevents memory leaks and stale-data bugs from in-flight requests after unmount.
 */
export function useAbortController() {
  const controllerRef = useRef<AbortController>(new AbortController());

  const abort = useCallback(() => {
    controllerRef.current.abort();
    controllerRef.current = new AbortController();
  }, []);

  const getSignal = useCallback(() => controllerRef.current.signal, []);

  useEffect(() => {
    return () => {
      controllerRef.current.abort();
    };
  }, []);

  return { abort, getSignal };
}
