import crypto from 'crypto';
import qrcode from 'qrcode';
import prisma from '../../db/prisma.js';
import { AppError } from '../../utils/customError.js';
import { HouseQRPayload } from '@smart-waste/shared';

const HMAC_SECRET = process.env.HOUSE_QR_HMAC_SECRET || 'fallback_secret_for_dev_only_min_32_chars';

export class QRService {
  private static signPublicCode(publicCode: string, version: number): string {
    const data = `v${version}:${publicCode}`;
    return crypto.createHmac('sha256', HMAC_SECRET).update(data).digest('hex');
  }

  public static verifyQRPayload(payload: HouseQRPayload): boolean {
    if (!payload || !payload.house || !payload.sig) return false;
    const expectedSig = this.signPublicCode(payload.house, payload.v || 1);
    return crypto.timingSafeEqual(Buffer.from(payload.sig), Buffer.from(expectedSig));
  }

  public static async getOrCreateHouseQR(houseId: string) {
    const house = await prisma.house.findUnique({
      where: { id: houseId },
      include: { qrCode: true, owner: true, area: true },
    });

    if (!house) {
      throw AppError.notFound('House not found');
    }

    if (house.qrCode && house.qrCode.isActive) {
      const payload: HouseQRPayload = {
        v: house.qrCode.version,
        house: house.qrCode.code,
        sig: this.signPublicCode(house.qrCode.code, house.qrCode.version),
      };
      const qrDataUrl = await qrcode.toDataURL(JSON.stringify(payload));
      return {
        id: house.qrCode.id,
        houseId: house.id,
        publicCode: house.qrCode.code,
        version: house.qrCode.version,
        isActive: house.qrCode.isActive,
        qrDataUrl,
        houseNo: house.houseNo,
        holdingNo: house.holdingNo,
        address: house.address,
        areaName: house.area?.name,
        createdAt: house.qrCode.createdAt.toISOString(),
        updatedAt: house.qrCode.updatedAt.toISOString(),
      };
    }

    const publicCode = `HSE_${crypto.randomBytes(6).toString('hex')}`;
    const newQr = await prisma.houseQRCode.create({
      data: {
        houseId,
        code: publicCode,
        version: 1,
        isActive: true,
      },
    });

    const payload: HouseQRPayload = {
      v: newQr.version,
      house: newQr.code,
      sig: this.signPublicCode(newQr.code, newQr.version),
    };
    const qrDataUrl = await qrcode.toDataURL(JSON.stringify(payload));

    return {
      id: newQr.id,
      houseId: house.id,
      publicCode: newQr.code,
      version: newQr.version,
      isActive: newQr.isActive,
      qrDataUrl,
      houseNo: house.houseNo,
      holdingNo: house.holdingNo,
      address: house.address,
      areaName: house.area?.name,
      createdAt: newQr.createdAt.toISOString(),
      updatedAt: newQr.updatedAt.toISOString(),
    };
  }

  public static async rotateHouseQR(houseId: string) {
    const house = await prisma.house.findUnique({
      where: { id: houseId },
      include: { qrCode: true },
    });

    if (!house) {
      throw AppError.notFound('House not found');
    }

    const newPublicCode = `HSE_${crypto.randomBytes(6).toString('hex')}`;
    const newVersion = house.qrCode ? house.qrCode.version + 1 : 1;

    const qr = await prisma.houseQRCode.upsert({
      where: { houseId },
      update: {
        code: newPublicCode,
        version: newVersion,
        isActive: true,
      },
      create: {
        houseId,
        code: newPublicCode,
        version: 1,
        isActive: true,
      },
    });

    const payload: HouseQRPayload = {
      v: qr.version,
      house: qr.code,
      sig: this.signPublicCode(qr.code, qr.version),
    };
    const qrDataUrl = await qrcode.toDataURL(JSON.stringify(payload));

    return {
      id: qr.id,
      houseId: house.id,
      publicCode: qr.code,
      version: qr.version,
      isActive: qr.isActive,
      qrDataUrl,
      createdAt: qr.createdAt.toISOString(),
      updatedAt: qr.updatedAt.toISOString(),
    };
  }
}
