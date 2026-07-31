import cors from 'cors';
import express from 'express';
import helmet from 'helmet';

import { env } from './config/env.js';
import { globalErrorHandler } from './middleware/globalError.js';
import { notFoundHandler } from './middleware/notFound.js';
import healthRoute from './routes/health.route.js';
import apiRouter from './routes/index.js';

const app = express();

// Security and parser middleware
app.use(helmet());
app.use(
  cors({
    origin: env.FRONTEND_URL || '*',
    credentials: true,
  }),
);
app.use(express.json());

// Direct health-check route
app.use('/health', healthRoute);

// direct root
app.use('/', (req, res) => {
  res.send('Hello Smart Waste API!');
});

// API v1 routes
app.use('/api/v1', apiRouter);

// 404 handler
app.use(notFoundHandler);

// Global error handler
app.use(globalErrorHandler);

export default app;
