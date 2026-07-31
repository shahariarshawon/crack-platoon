import { Router } from 'express';
import multer from 'multer';
import { WasteScansController } from './waste-scans.controller.js';
import { authenticate } from '../../middleware/auth.js';

const upload = multer({
  limits: { fileSize: 5 * 1024 * 1024 },
});

const router = Router();

router.use(authenticate);

router.post('/classify', upload.single('image'), WasteScansController.classify);
router.get('/', WasteScansController.getScanHistory);
router.patch('/:id/correction', WasteScansController.correctScan);

export default router;
