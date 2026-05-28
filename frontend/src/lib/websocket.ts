import { WSMessage } from '@/types';

type MessageCallback = (message: WSMessage) => void;

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:5000';
const MAX_RETRIES = 5;
const HEARTBEAT_INTERVAL = 30_000;

export class WebSocketManager {
  private ws: WebSocket | null = null;
  private retries = 0;
  private heartbeatTimer: ReturnType<typeof setInterval> | null = null;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private callbacks: Map<string, Set<MessageCallback>> = new Map();
  private globalCallbacks: Set<MessageCallback> = new Set();
  private assignmentId: string | null = null;
  private destroyed = false;

  connect(assignmentId?: string): void {
    this.destroyed = false;
    if (assignmentId) this.assignmentId = assignmentId;
    this.createConnection();
  }

  private createConnection(): void {
    if (this.destroyed) return;

    try {
      const url = this.assignmentId
        ? `${WS_URL}?assignmentId=${this.assignmentId}`
        : WS_URL;

      this.ws = new WebSocket(url);

      this.ws.onopen = () => {
        this.retries = 0;
        this.startHeartbeat();
        this.globalCallbacks.forEach((cb) =>
          cb({
            type: 'generation_started',
            assignmentId: this.assignmentId || '',
          })
        );
      };

      this.ws.onmessage = (event) => {
        try {
          const message: WSMessage = JSON.parse(event.data);
          this.dispatch(message);
        } catch {
          /* ignore malformed messages */
        }
      };

      this.ws.onclose = () => {
        this.stopHeartbeat();
        if (!this.destroyed) this.scheduleReconnect();
      };

      this.ws.onerror = () => {
        this.ws?.close();
      };
    } catch {
      if (!this.destroyed) this.scheduleReconnect();
    }
  }

  private dispatch(message: WSMessage): void {
    /* Assignment-specific callbacks */
    const assignmentCbs = this.callbacks.get(message.assignmentId);
    if (assignmentCbs) {
      assignmentCbs.forEach((cb) => cb(message));
    }

    /* Global callbacks */
    this.globalCallbacks.forEach((cb) => cb(message));
  }

  subscribe(assignmentId: string, callback: MessageCallback): () => void {
    if (!this.callbacks.has(assignmentId)) {
      this.callbacks.set(assignmentId, new Set());
    }
    this.callbacks.get(assignmentId)!.add(callback);

    return () => {
      this.callbacks.get(assignmentId)?.delete(callback);
      if (this.callbacks.get(assignmentId)?.size === 0) {
        this.callbacks.delete(assignmentId);
      }
    };
  }

  onMessage(callback: MessageCallback): () => void {
    this.globalCallbacks.add(callback);
    return () => {
      this.globalCallbacks.delete(callback);
    };
  }

  private startHeartbeat(): void {
    this.stopHeartbeat();
    this.heartbeatTimer = setInterval(() => {
      if (this.ws?.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({ type: 'ping' }));
      }
    }, HEARTBEAT_INTERVAL);
  }

  private stopHeartbeat(): void {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }

  private scheduleReconnect(): void {
    if (this.retries >= MAX_RETRIES || this.destroyed) return;

    const delay = Math.min(1000 * Math.pow(2, this.retries), 16_000);
    this.retries++;

    this.reconnectTimer = setTimeout(() => {
      this.createConnection();
    }, delay);
  }

  getStatus(): 'connecting' | 'connected' | 'disconnected' {
    if (!this.ws) return 'disconnected';
    switch (this.ws.readyState) {
      case WebSocket.CONNECTING:
        return 'connecting';
      case WebSocket.OPEN:
        return 'connected';
      default:
        return 'disconnected';
    }
  }

  disconnect(): void {
    this.destroyed = true;
    this.stopHeartbeat();
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.callbacks.clear();
    this.globalCallbacks.clear();
  }
}

/* Singleton */
let instance: WebSocketManager | null = null;

export function getWSManager(): WebSocketManager {
  if (!instance) {
    instance = new WebSocketManager();
  }
  return instance;
}
