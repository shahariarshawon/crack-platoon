import { Router } from 'express';

import authRoute from '../modules/auth/auth.route.js';
import complaintsRoute from '../modules/complaints/complaints.route.js';
import dashboardRoute from '../modules/dashboard/dashboard.route.js';
import healthRoute from '../modules/health/health.route.js';
import houseOwnerRoute from '../modules/house-owner/house-owner.route.js';
import landfillsRoute from '../modules/landfills/landfills.route.js';
import notificationsRoute from '../modules/notifications/notifications.route.js';
import pickupsRoute from '../modules/pickups/pickups.route.js';
import rewardsRoute from '../modules/rewards/rewards.route.js';
import stsRoute from '../modules/sts/sts.route.js';
import trucksRoute from '../modules/trucks/trucks.route.js';
import vansRoute from '../modules/vans/vans.route.js';
import qrRoute from '../modules/qr/qr.route.js';
import wasteScansRoute from '../modules/waste-scans/waste-scans.route.js';
import locationRoute from '../modules/location/location.route.js';

const router = Router();

// Modular API v1 routes
router.use('/health', healthRoute);
router.use('/auth', authRoute);
router.use('/house-owner', houseOwnerRoute);
router.use('/pickups', pickupsRoute);
router.use('/complaints', complaintsRoute);
router.use('/rewards', rewardsRoute);
router.use('/vans', vansRoute);
router.use('/sts', stsRoute);
router.use('/trucks', trucksRoute);
router.use('/landfills', landfillsRoute);
router.use('/notifications', notificationsRoute);
router.use('/dashboard', dashboardRoute);
router.use('/waste-scans', wasteScansRoute);
router.use('/location', locationRoute);
router.use('/', qrRoute); // Handles /houses/:houseId/qr

export default router;
