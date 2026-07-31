import { Router } from 'express';

import { authenticate } from '../../middleware/auth.js';
import { getMyRewardAccount, getTransactions } from './rewards.controller.js';

const router = Router();

router.use(authenticate);

router.get('/me', getMyRewardAccount);
router.get('/transactions', getTransactions);

export default router;
