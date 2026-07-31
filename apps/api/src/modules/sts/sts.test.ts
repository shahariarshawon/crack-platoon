import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../../app.js';
import prisma from '../../db/prisma.js';

vi.mock('../../db/prisma.js', () => ({
  default: {
    user: {
      findUnique: vi.fn(),
      findMany: vi.fn(),
    },
    sTS: {
      findFirst: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
    },
    manualVan: {
      findMany: vi.fn(),
      findFirst: vi.fn(),
      update: vi.fn(),
    },
    sTSWasteEntry: {
      create: vi.fn(),
    },
    vanTrip: {
      updateMany: vi.fn(),
    },
    wasteDiscrepancy: {
      create: vi.fn(),
    },
    truckRequest: {
      findFirst: vi.fn(),
      create: vi.fn(),
    },
    landfill: {
      findFirst: vi.fn(),
    },
    auditLog: {
      create: vi.fn(),
    },
    $transaction: vi.fn((cb) => cb(prisma)),
  },
}));

vi.mock('../../realtime/realtime-publisher.js', () => ({
  RealtimePublisher: {
    publishToSTS: vi.fn(),
    publishToArea: vi.fn(),
    publishToRole: vi.fn(),
    publishToVan: vi.fn(),
    publishToLandfill: vi.fn(),
  },
}));

vi.mock('../../services/notification.service.js', () => ({
  NotificationService: {
    createNotification: vi.fn(),
  },
}));

describe('STS Module Integration Tests', () => {
  const secret = process.env.JWT_ACCESS_SECRET || 'test-jwt-access-secret-key-min-32-chars-long';
  const stsManagerToken = jwt.sign(
    { id: 'sts-mgr-1', email: 'sts@wasteflow.bd', role: 'STS_MANAGER' },
    secret,
    { expiresIn: '1h' }
  );

  beforeEach(() => {
    vi.clearAllMocks();
    (prisma.user.findUnique as any).mockResolvedValue({
      id: 'sts-mgr-1',
      role: 'STS_MANAGER',
      isActive: true,
      sts: {
        id: 'sts-1',
        name: 'Dhanmondi STS',
        code: 'STS-01',
        capacityKg: 50000,
        currentWaste: 10000,
        areaId: 'area-1',
      },
    });
  });

  it('should fetch STS overview and fullness percentage', async () => {
    const res = await request(app)
      .get('/api/v1/sts/overview')
      .set('Authorization', `Bearer ${stsManagerToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.name).toBe('Dhanmondi STS');
    expect(res.body.data.fullnessPercentage).toBe(20);
  });

  it('should verify van waste successfully and reset van load', async () => {
    (prisma.manualVan.findFirst as any).mockResolvedValue({
      id: 'van-1',
      vanNo: 'VAN-01',
      currentLoad: 150,
      maxLoadKg: 200,
      areaId: 'area-1',
      stsId: 'sts-1',
    });

    (prisma.sTSWasteEntry.create as any).mockResolvedValue({ id: 'entry-1', weightKg: 145 });
    (prisma.manualVan.update as any).mockResolvedValue({ id: 'van-1', status: 'IDLE', currentLoad: 0, tripCount: 1, updatedAt: new Date() });
    (prisma.sTS.update as any).mockResolvedValue({ id: 'sts-1', currentWaste: 10145, capacityKg: 50000, updatedAt: new Date() });

    const res = await request(app)
      .post('/api/v1/sts/van-verifications')
      .set('Authorization', `Bearer ${stsManagerToken}`)
      .send({ vanId: 'van-1', actualReceivedAmount: 145 });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('should reject verification if STS capacity would overflow (VALIDATION_ERROR)', async () => {
    (prisma.user.findUnique as any).mockResolvedValue({
      id: 'sts-mgr-1',
      role: 'STS_MANAGER',
      isActive: true,
      sts: {
        id: 'sts-1',
        name: 'Dhanmondi STS',
        code: 'STS-01',
        capacityKg: 10000,
        currentWaste: 9900, // Near full
        areaId: 'area-1',
      },
    });

    const res = await request(app)
      .post('/api/v1/sts/van-verifications')
      .set('Authorization', `Bearer ${stsManagerToken}`)
      .send({ vanId: 'van-1', actualReceivedAmount: 500 }); // 9900 + 500 = 10400 > 10000

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});
