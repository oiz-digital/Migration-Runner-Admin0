import { useEffect, useRef } from "react";

/**
 * useEventListener — safely attaches and removes DOM event listeners.
 * Prevents memory leaks from forgotten removeEventListener calls.
 * Handles window, document, or any EventTarget.
 */
export function useEventListener<
  K extends keyof WindowEventMap,
>(
  eventName: K,
  handler: (event: WindowEventMap[K]) => void,
  element?: Window | null,
  options?: AddEventListenerOptions,
): void;
export function useEventListener<
  K extends keyof DocumentEventMap,
>(
  eventName: K,
  handler: (event: DocumentEventMap[K]) => void,
  element: Document | null,
  options?: AddEventListenerOptions,
): void;
export function useEventListener<
  K extends keyof HTMLElementEventMap,
>(
  eventName: K,
  handler: (event: HTMLElementEventMap[K]) => void,
  element: HTMLElement | null,
  options?: AddEventListenerOptions,
): void;
export function useEventListener(
  eventName: string,
  handler: (event: Event) => void,
  element: EventTarget | null = window,
  options?: AddEventListenerOptions,
): void {
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    const target = element;
    if (!target) return;
    const listener = (event: Event) => handlerRef.current(event);
    target.addEventListener(eventName, listener, options);
    return () => target.removeEventListener(eventName, listener, options);
  }, [eventName, element, options]);
}
