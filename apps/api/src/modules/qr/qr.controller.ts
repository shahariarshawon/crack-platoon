import { Request, Response, NextFunction } from 'express';
import { QRService } from './qr.service.js';
import { sendSuccess } from '../../utils/apiResponse.js';

export class QRController {
  public static async getHouseQR(req: Request, res: Response, next: NextFunction) {
    try {
      const houseId = req.params.houseId as string;
      const result = await QRService.getOrCreateHouseQR(houseId);
      return sendSuccess({
        res,
        statusCode: 200,
        message: 'House QR retrieved successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  public static async rotateHouseQR(req: Request, res: Response, next: NextFunction) {
    try {
      const houseId = req.params.houseId as string;
      const result = await QRService.rotateHouseQR(houseId);
      return sendSuccess({
        res,
        statusCode: 200,
        message: 'House QR rotated successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
}
