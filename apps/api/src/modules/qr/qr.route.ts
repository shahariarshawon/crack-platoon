import { Router } from 'express';
import { QRController } from './qr.controller.js';
import { authenticate } from '../../middleware/auth.js';

const router = Router();

router.use(authenticate);

router.get('/houses/:houseId/qr', QRController.getHouseQR);
router.post('/houses/:houseId/qr', QRController.getHouseQR);
router.post('/houses/:houseId/qr/rotate', QRController.rotateHouseQR);
router.get('/houses/:houseId/qr/print', QRController.getHouseQR);

export default router;
