import WebSocket, { WebSocketServer } from 'ws';
import { Server as HttpServer } from 'http';
import { WsIncomingMessage, WsOutgoingMessage } from '../types';

// Map of assignmentId -> Set of WebSocket clients
const subscriptions = new Map<string, Set<WebSocket>>();

// Map of WebSocket client -> Set of assignmentIds they're subscribed to
const clientSubscriptions = new Map<WebSocket, Set<string>>();

let wss: WebSocketServer | null = null;
let heartbeatInterval: NodeJS.Timeout | null = null;

const HEARTBEAT_INTERVAL_MS = 30000;

interface ExtendedWebSocket extends WebSocket {
  isAlive?: boolean;
}

export function initializeWebSocket(server: HttpServer): WebSocketServer {
  wss = new WebSocketServer({ server, path: '/ws' });

  console.log('[WebSocket] Server initialized');

  wss.on('connection', (ws: ExtendedWebSocket) => {
    ws.isAlive = true;
    console.log('[WebSocket] Client connected');

    ws.on('pong', () => {
      ws.isAlive = true;
    });

    ws.on('message', (data: WebSocket.RawData) => {
      try {
        const message: WsIncomingMessage = JSON.parse(data.toString());
        handleMessage(ws, message);
      } catch (error) {
        console.error('[WebSocket] Failed to parse message:', error);
        ws.send(
          JSON.stringify({
            type: 'error',
            message: 'Invalid message format. Expected JSON.',
          })
        );
      }
    });

    ws.on('close', () => {
      cleanupClient(ws);
      console.log('[WebSocket] Client disconnected');
    });

    ws.on('error', (error: Error) => {
      console.error('[WebSocket] Client error:', error.message);
      cleanupClient(ws);
    });

    // Send welcome message
    ws.send(
      JSON.stringify({
        type: 'connected',
        message: 'Connected to AstraTest WebSocket server',
        timestamp: new Date().toISOString(),
      })
    );
  });

  // Start heartbeat
  heartbeatInterval = setInterval(() => {
    if (!wss) return;

    wss.clients.forEach((ws) => {
      const extWs = ws as ExtendedWebSocket;
      if (extWs.isAlive === false) {
        console.log('[WebSocket] Terminating stale client');
        cleanupClient(extWs);
        return extWs.terminate();
      }
      extWs.isAlive = false;
      extWs.ping();
    });
  }, HEARTBEAT_INTERVAL_MS);

  return wss;
}

function handleMessage(ws: WebSocket, message: WsIncomingMessage): void {
  if (message.type === 'subscribe' && message.assignmentId) {
    const { assignmentId } = message;

    // Add to subscriptions map
    if (!subscriptions.has(assignmentId)) {
      subscriptions.set(assignmentId, new Set());
    }
    subscriptions.get(assignmentId)!.add(ws);

    // Track client's subscriptions
    if (!clientSubscriptions.has(ws)) {
      clientSubscriptions.set(ws, new Set());
    }
    clientSubscriptions.get(ws)!.add(assignmentId);

    console.log(`[WebSocket] Client subscribed to assignment ${assignmentId}`);

    ws.send(
      JSON.stringify({
        type: 'subscribed',
        assignmentId,
        timestamp: new Date().toISOString(),
      })
    );
  }
}

function cleanupClient(ws: WebSocket): void {
  const assignments = clientSubscriptions.get(ws);
  if (assignments) {
    for (const assignmentId of assignments) {
      const clients = subscriptions.get(assignmentId);
      if (clients) {
        clients.delete(ws);
        if (clients.size === 0) {
          subscriptions.delete(assignmentId);
        }
      }
    }
    clientSubscriptions.delete(ws);
  }
}

export function broadcastToAssignment(
  assignmentId: string,
  data: WsOutgoingMessage
): void {
  const clients = subscriptions.get(assignmentId);
  if (!clients || clients.size === 0) {
    console.log(
      `[WebSocket] No subscribers for assignment ${assignmentId}, skipping broadcast`
    );
    return;
  }

  const message = JSON.stringify(data);
  let sentCount = 0;

  clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
      sentCount++;
    }
  });

  console.log(
    `[WebSocket] Broadcast "${data.type}" to ${sentCount}/${clients.size} clients for assignment ${assignmentId}`
  );
}

export function closeWebSocket(): void {
  if (heartbeatInterval) {
    clearInterval(heartbeatInterval);
    heartbeatInterval = null;
  }

  if (wss) {
    wss.clients.forEach((client) => {
      client.close(1001, 'Server shutting down');
    });
    wss.close();
    wss = null;
  }

  subscriptions.clear();
  clientSubscriptions.clear();
  console.log('[WebSocket] Server closed');
}
