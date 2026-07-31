import { Router } from 'express';

import authRoute from '../modules/auth/auth.route.js';
import healthRoute from '../modules/health/health.route.js';
import houseOwnerRoute from '../modules/house-owner/house-owner.route.js';

const router = Router();

// Modular API v1 routes
router.use('/health', healthRoute);
router.use('/auth', authRoute);
router.use('/house-owner', houseOwnerRoute);

export default router;
