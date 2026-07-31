import { createServer } from 'http';
import app from './app.js';
import { env } from './config/env.js';
import { initSocketIO } from './services/socket.service.js';
import { initFirebaseAdmin } from './services/firebase.service.js';

const port = env.PORT || 4000;

const httpServer = createServer(app);

// Initialize Socket.IO server
initSocketIO(httpServer);

// Initialize Firebase Admin (optional push)
initFirebaseAdmin();

httpServer.listen(port, () => {
  console.log(`🚀 Smart Waste API server running with Socket.IO on http://localhost:${port}`);
  console.log(`🏥 Health check available at http://localhost:${port}/health`);
});
