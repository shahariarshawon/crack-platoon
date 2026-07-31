import { Request, Response, NextFunction } from 'express';
import { WasteScansService } from './waste-scans.service.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import { AppError } from '../../utils/customError.js';

export class WasteScansController {
  public static async classify(req: Request, res: Response, next: NextFunction) {
    try {
      let fileBuffer: Buffer | null = null;
      let mimeType = 'image/jpeg';

      if (req.file) {
        fileBuffer = req.file.buffer;
        mimeType = req.file.mimetype;
      } else if (req.body?.imageBase64) {
        const base64Str = req.body.imageBase64.replace(/^data:image\/\w+;base64,/, '');
        fileBuffer = Buffer.from(base64Str, 'base64');
        if (req.body.mimeType) mimeType = req.body.mimeType;
      }

      if (!fileBuffer) {
        throw AppError.badRequest('Image file or base64 data required for AI classification.');
      }

      const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp'];
      if (!allowedMimeTypes.includes(mimeType)) {
        throw AppError.badRequest('Unsupported image format. Allowed: JPEG, PNG, WEBP.');
      }

      const maxSizeBytes = Number(process.env.GEMINI_MAX_IMAGE_SIZE_MB || 5) * 1024 * 1024;
      if (fileBuffer.length > maxSizeBytes) {
        throw AppError.badRequest(`Image size exceeds max limit of ${process.env.GEMINI_MAX_IMAGE_SIZE_MB || 5}MB.`);
      }

      const result = await WasteScansService.classifyAndSaveScan(
        req.user!.id,
        fileBuffer,
        mimeType
      );

      return sendSuccess({
        res,
        statusCode: 200,
        message: 'Waste classified successfully with AI model',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  public static async getScanHistory(req: Request, res: Response, next: NextFunction) {
    try {
      const history = await WasteScansService.getScanHistory(req.user!.id);
      return sendSuccess({
        res,
        statusCode: 200,
        message: 'Scan history retrieved successfully',
        data: history,
      });
    } catch (error) {
      next(error);
    }
  }

  public static async correctScan(req: Request, res: Response, next: NextFunction) {
    try {
      const id = req.params.id as string;
      const { ownerCorrectedType, correctionReason } = req.body;
      const updated = await WasteScansService.correctScanCategory(
        req.user!.id,
        id,
        ownerCorrectedType,
        correctionReason
      );
      return sendSuccess({
        res,
        statusCode: 200,
        message: 'Scan category corrected successfully',
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  }
}
