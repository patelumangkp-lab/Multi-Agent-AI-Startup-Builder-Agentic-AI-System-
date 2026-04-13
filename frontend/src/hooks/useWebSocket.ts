'use client';
import { useEffect, useRef, useCallback, useState } from 'react';
import { getWsUrl } from '@/lib/api';

interface UseWebSocketOptions {
  startupId: number;
  onMessage: (data: Record<string, unknown>) => void;
  enabled?: boolean;
}

export function useWebSocket({ startupId, onMessage, enabled = true }: UseWebSocketOptions) {
  const wsRef = useRef<WebSocket | null>(null);
  const [connected, setConnected] = useState(false);
  const reconnectRef = useRef<NodeJS.Timeout>(undefined);
  const onMessageRef = useRef(onMessage);
  onMessageRef.current = onMessage;

  const connect = useCallback(() => {
    if (!enabled || !startupId) return;

    try {
      const ws = new WebSocket(getWsUrl(startupId));
      wsRef.current = ws;

      ws.onopen = () => {
        setConnected(true);
        // Start ping interval
        const ping = setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) ws.send('ping');
        }, 15000);
        ws.addEventListener('close', () => clearInterval(ping));
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'pong') return;
          onMessageRef.current(data);
        } catch { /* ignore parse errors */ }
      };

      ws.onclose = () => {
        setConnected(false);
        // Auto-reconnect in 3s
        reconnectRef.current = setTimeout(connect, 3000);
      };

      ws.onerror = () => ws.close();
    } catch { /* connection failed */ }
  }, [startupId, enabled]);

  useEffect(() => {
    connect();
    return () => {
      clearTimeout(reconnectRef.current);
      wsRef.current?.close();
    };
  }, [connect]);

  return { connected };
}
