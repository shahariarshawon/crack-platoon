import { Router } from 'express';
import healthRoute from '../modules/health/health.route.js';

const router = Router();

// Modular API v1 routes
router.use('/health', healthRoute);

export default router;
