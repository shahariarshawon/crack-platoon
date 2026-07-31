import { createServer } from 'http';
import app from './app.js';
import { env } from './config/env.js';
import prisma from './db/prisma.js';
import { initSocketIO, closeSocketIO } from './services/socket.service.js';
import { initFirebaseAdmin } from './services/firebase.service.js';

const port = env.PORT || 4000;
const host = '0.0.0.0';

const httpServer = createServer(app);

// Initialize Socket.IO server on shared HTTP server
initSocketIO(httpServer);

// Initialize Firebase Admin if enabled
initFirebaseAdmin();

const server = httpServer.listen(port, host, () => {
  console.log(`[INFO] Smart Waste API server listening on http://${host}:${port} (NODE_ENV=${env.NODE_ENV})`);
});

let isShuttingDown = false;

const gracefulShutdown = async (signal: string) => {
  if (isShuttingDown) return;
  isShuttingDown = true;
  console.log(`[INFO] Received ${signal}. Starting graceful shutdown...`);

  // Close HTTP server to stop accepting new requests
  server.close(async () => {
    console.log('[INFO] HTTP server closed.');

    try {
      // Close Socket.IO server
      await closeSocketIO();
      console.log('[INFO] Socket.IO connection closed.');

      // Disconnect Prisma client
      await prisma.$disconnect();
      console.log('[INFO] Database client disconnected.');

      process.exit(0);
    } catch (err) {
      console.error('[ERROR] Error during graceful shutdown:', err);
      process.exit(1);
    }
  });

  // Force exit after 10s timeout
  setTimeout(() => {
    console.error('[ERROR] Graceful shutdown timed out, forcing exit.');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
