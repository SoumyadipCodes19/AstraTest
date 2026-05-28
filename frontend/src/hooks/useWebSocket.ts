'use client';

import { useEffect, useRef } from 'react';
import { WebSocketManager } from '@/lib/websocket';
import { useWebSocketStore } from '@/store/useWebSocketStore';
import { WSMessage } from '@/types';

interface UseWebSocketResult {
  status: 'connecting' | 'connected' | 'disconnected';
  progress: { step: string; percentage: number } | null;
  isComplete: boolean;
  isFailed: boolean;
  paperId: string | null;
  errorMessage: string | null;
}

export function useWebSocket(assignmentId: string | null): UseWebSocketResult {
  const wsRef = useRef<WebSocketManager | null>(null);
  const {
    status,
    progress,
    generationComplete,
    generationFailed,
    paperId,
    errorMessage,
    setStatus,
    handleMessage,
    reset,
  } = useWebSocketStore();

  useEffect(() => {
    if (!assignmentId) return;

    reset();
    setStatus('connecting');

    const ws = new WebSocketManager();
    wsRef.current = ws;

    const unsubGlobal = ws.onMessage((message: WSMessage) => {
      setStatus('connected');
    });

    const unsub = ws.subscribe(assignmentId, (message: WSMessage) => {
      handleMessage(message);
    });

    ws.connect(assignmentId);

    return () => {
      unsub();
      unsubGlobal();
      ws.disconnect();
      wsRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assignmentId]);

  return {
    status,
    progress,
    isComplete: generationComplete,
    isFailed: generationFailed,
    paperId,
    errorMessage,
  };
}
