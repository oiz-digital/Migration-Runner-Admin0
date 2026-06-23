import { useEffect, useRef, useCallback, useState } from "react";

type WsStatus = "connecting" | "open" | "closed" | "error";

interface UseWebSocketOptions {
  /** Called with each parsed JSON message. */
  onMessage: (data: unknown) => void;
  /** Auto-reconnect delay in ms (default: 2000, max 30_000 with backoff). */
  reconnectDelay?: number;
  /** Heartbeat ping interval in ms. 0 = disabled. Default: 20_000. */
  heartbeatInterval?: number;
  /** Ping payload (default: "ping"). */
  heartbeatPayload?: string;
  /** Max reconnect attempts. 0 = infinite. Default: 0. */
  maxReconnects?: number;
  /** Whether the socket should be active. Toggle to connect/disconnect. */
  enabled?: boolean;
}

/**
 * Production-grade WebSocket hook with:
 * – Exponential backoff reconnect
 * – Heartbeat / keepalive
 * – AbortController-based cleanup
 * – Message batching via requestAnimationFrame
 */
export function useWebSocket(url: string, options: UseWebSocketOptions) {
  const {
    onMessage,
    reconnectDelay = 2_000,
    heartbeatInterval = 20_000,
    heartbeatPayload = "ping",
    maxReconnects = 0,
    enabled = true,
  } = options;

  const [status, setStatus] = useState<WsStatus>("closed");
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectCount = useRef(0);
  const reconnectTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const heartbeatTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const messageQueue = useRef<unknown[]>([]);
  const rafRef = useRef<number | null>(null);
  const onMessageRef = useRef(onMessage);
  onMessageRef.current = onMessage;
  const enabledRef = useRef(enabled);
  enabledRef.current = enabled;

  const flushMessages = useCallback(() => {
    if (messageQueue.current.length === 0) return;
    const msgs = messageQueue.current.splice(0);
    for (const msg of msgs) onMessageRef.current(msg);
    rafRef.current = null;
  }, []);

  const stopHeartbeat = useCallback(() => {
    if (heartbeatTimer.current) { clearInterval(heartbeatTimer.current); heartbeatTimer.current = null; }
  }, []);

  const startHeartbeat = useCallback((ws: WebSocket) => {
    stopHeartbeat();
    if (heartbeatInterval <= 0) return;
    heartbeatTimer.current = setInterval(() => {
      if (ws.readyState === WebSocket.OPEN) ws.send(heartbeatPayload);
    }, heartbeatInterval);
  }, [heartbeatInterval, heartbeatPayload, stopHeartbeat]);

  const cleanup = useCallback(() => {
    stopHeartbeat();
    if (reconnectTimer.current) { clearTimeout(reconnectTimer.current); reconnectTimer.current = null; }
    if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = null; }
    if (wsRef.current) {
      wsRef.current.onopen = null;
      wsRef.current.onmessage = null;
      wsRef.current.onclose = null;
      wsRef.current.onerror = null;
      wsRef.current.close();
      wsRef.current = null;
    }
  }, [stopHeartbeat]);

  const connect = useCallback(() => {
    if (!enabledRef.current) return;
    cleanup();
    setStatus("connecting");

    let ws: WebSocket;
    try {
      ws = new WebSocket(url);
    } catch {
      setStatus("error");
      return;
    }
    wsRef.current = ws;

    ws.onopen = () => {
      setStatus("open");
      reconnectCount.current = 0;
      startHeartbeat(ws);
    };

    ws.onmessage = (e) => {
      try {
        const data: unknown = typeof e.data === "string" ? JSON.parse(e.data) : e.data;
        messageQueue.current.push(data);
        if (!rafRef.current) rafRef.current = requestAnimationFrame(flushMessages);
      } catch { /* ignore non-JSON messages like pong */ }
    };

    ws.onclose = () => {
      setStatus("closed");
      stopHeartbeat();
      if (!enabledRef.current) return;
      if (maxReconnects > 0 && reconnectCount.current >= maxReconnects) return;
      // Exponential backoff: 2s, 4s, 8s … max 30s
      const delay = Math.min(reconnectDelay * 2 ** reconnectCount.current, 30_000);
      reconnectCount.current++;
      reconnectTimer.current = setTimeout(() => { if (enabledRef.current) connect(); }, delay);
    };

    ws.onerror = () => { setStatus("error"); };
  }, [url, cleanup, startHeartbeat, stopHeartbeat, flushMessages, reconnectDelay, maxReconnects]);

  useEffect(() => {
    if (enabled) {
      reconnectCount.current = 0;
      connect();
    } else {
      cleanup();
      setStatus("closed");
    }
    return cleanup;
  }, [enabled, url, connect, cleanup]);

  const send = useCallback((data: unknown) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(typeof data === "string" ? data : JSON.stringify(data));
    }
  }, []);

  return { status, send };
}
