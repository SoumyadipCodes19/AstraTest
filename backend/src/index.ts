import { env } from './config/env';
import { connectDatabase, disconnectDatabase } from './config/database';
import { createRedisClient, disconnectRedis } from './config/redis';
import { closeQueue } from './queues/generationQueue';
import { startGenerationWorker, stopGenerationWorker } from './workers/generationWorker';
import { initializeWebSocket, closeWebSocket } from './websocket/wsHandler';
import { errorHandler } from './middleware/errorHandler';
import assignmentRoutes from './routes/assignments';
import paperRoutes from './routes/papers';
import userRoutes from './routes/users';

import express from 'express';
import cors from 'cors';
import http from 'http';
import path from 'path';
import fs from 'fs';

async function bootstrap(): Promise<void> {
  // Ensure uploads directory exists
  const uploadsDir = path.resolve(__dirname, '../uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
    console.log('[Setup] Created uploads directory');
  }

  // Connect to MongoDB
  await connectDatabase();

  // Initialize Redis
  createRedisClient();

  // Create Express app
  const app = express();

  // Middleware
  app.use(
    cors({
      origin: env.CORS_ORIGIN,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Serve uploaded files statically
  app.use('/uploads', express.static(uploadsDir));

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({
      success: true,
      data: {
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: env.NODE_ENV,
      },
    });
  });

  // API Routes
  app.use('/api/assignments', assignmentRoutes);
  app.use('/api/papers', paperRoutes);
  app.use('/api/users', userRoutes);

  // 404 handler
  app.use((_req, res) => {
    res.status(404).json({
      success: false,
      error: 'Route not found',
    });
  });

  // Global error handler
  app.use(errorHandler);

  // Create HTTP server
  const server = http.createServer(app);

  // Initialize WebSocket server on the same HTTP server
  initializeWebSocket(server);

  // Start the BullMQ worker
  startGenerationWorker();

  // Start listening
  server.listen(env.PORT, () => {
    console.log(`
╔══════════════════════════════════════════════════╗
║          AstraTest Backend Server Started           ║
╠══════════════════════════════════════════════════╣
║  HTTP Server:    http://localhost:${env.PORT}          ║
║  WebSocket:      ws://localhost:${env.PORT}/ws          ║
║  Environment:    ${env.NODE_ENV.padEnd(30)}║
║  API Health:     http://localhost:${env.PORT}/api/health ║
╚══════════════════════════════════════════════════╝
    `);
  });

  // Graceful shutdown
  const shutdown = async (signal: string) => {
    console.log(`\n[Shutdown] Received ${signal}. Shutting down gracefully...`);

    server.close(() => {
      console.log('[Shutdown] HTTP server closed');
    });

    closeWebSocket();
    await stopGenerationWorker();
    await closeQueue();
    await disconnectRedis();
    await disconnectDatabase();

    console.log('[Shutdown] All connections closed. Exiting.');
    process.exit(0);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  process.on('unhandledRejection', (reason) => {
    console.error('[Unhandled Rejection]', reason);
  });

  process.on('uncaughtException', (error) => {
    console.error('[Uncaught Exception]', error);
    process.exit(1);
  });
}

bootstrap().catch((error) => {
  console.error('[Bootstrap] Failed to start server:', error);
  process.exit(1);
});
