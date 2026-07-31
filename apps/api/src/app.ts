import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';

import { env } from './config/env.js';
import { globalErrorHandler } from './middleware/globalError.js';
import { notFoundHandler } from './middleware/notFound.js';
import { apiRateLimiter } from './middleware/rateLimiter.js';
import healthRoute from './modules/health/health.route.js';
import apiRouter from './routes/index.js';

const app = express();

// Security and parser middleware
app.use(helmet());
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token'],
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Apply rate limiter to API routes
app.use('/api', apiRateLimiter);

// Direct root route
app.get('/', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to Smart Waste Management API',
    version: '1.0.0',
    documentation: '/api/v1',
  });
});

// Direct health-check route
app.use('/health', healthRoute);

// API v1 routes
app.use('/api/v1', apiRouter);

// 404 handler
app.use(notFoundHandler);

// Global error handler
app.use(globalErrorHandler);

export default app;
