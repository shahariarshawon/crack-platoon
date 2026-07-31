import { UserRole } from '@prisma/client';
import { Router } from 'express';

import { authenticate } from '../../middleware/auth.js';
import { authorize } from '../../middleware/authorize.js';
import {
  getAreaHeadDashboard,
  getHouseOwnerDashboard,
  getLandfillManagerDashboard,
  getMayorDashboard,
  getSTSManagerDashboard,
  getVanDriverDashboard,
} from './dashboard.controller.js';

const router = Router();

router.use(authenticate);

router.get('/house-owner', authorize(UserRole.HOUSE_OWNER), getHouseOwnerDashboard);
router.get('/van-driver', authorize(UserRole.VAN_DRIVER), getVanDriverDashboard);
router.get('/sts-manager', authorize(UserRole.STS_MANAGER), getSTSManagerDashboard);
router.get('/landfill-manager', authorize(UserRole.LANDFILL_MANAGER), getLandfillManagerDashboard);
router.get('/area-head', authorize(UserRole.AREA_HEAD), getAreaHeadDashboard);
router.get('/mayor', authorize(UserRole.MAYOR), getMayorDashboard);

export default router;
