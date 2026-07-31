import { Router } from 'express';
import { LocationController } from './location.controller.js';
import { authenticate } from '../../middleware/auth.js';

const router = Router();

router.use(authenticate);

router.post('/geocode', LocationController.geocode);
router.post('/reverse-geocode', LocationController.reverseGeocode);
router.post('/ping', LocationController.pingLocation);
router.post('/routes/manual-van', LocationController.getManualVanRoute);
router.post('/routes/truck', LocationController.getTruckRoute);

export default router;
