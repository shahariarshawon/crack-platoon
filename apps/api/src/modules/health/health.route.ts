import { Router } from 'express';

import { validateRequest } from '../../middleware/validate.js';
import { getHealthStatus } from './health.controller.js';
import { healthCheckQuerySchema } from './health.schema.js';

const router = Router();

router.get('/', validateRequest(healthCheckQuerySchema), getHealthStatus);

export default router;
