import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../../app.js';
import prisma from '../../db/prisma.js';

vi.mock('../../db/prisma.js', () => ({
  default: {
    user: {
      findUnique: vi.fn(),
      count: vi.fn(),
    },
    area: {
      count: vi.fn(),
      findFirst: vi.fn(),
    },
    house: {
      count: vi.fn(),
      findMany: vi.fn(),
      findFirst: vi.fn(),
    },
    pickupRequest: {
      count: vi.fn(),
      findMany: vi.fn(),
      findFirst: vi.fn(),
    },
    manualVan: {
      count: vi.fn(),
      findMany: vi.fn(),
      findFirst: vi.fn(),
    },
    sTS: {
      count: vi.fn(),
      findMany: vi.fn(),
      findFirst: vi.fn(),
      aggregate: vi.fn(),
    },
    truck: {
      count: vi.fn(),
      findMany: vi.fn(),
    },
    landfill: {
      count: vi.fn(),
      findMany: vi.fn(),
      findFirst: vi.fn(),
    },
    complaint: {
      count: vi.fn(),
      findMany: vi.fn(),
    },
    sTSWasteEntry: {
      aggregate: vi.fn(),
    },
    landfillWasteEntry: {
      aggregate: vi.fn(),
    },
    rewardAccount: {
      findUnique: vi.fn(),
    },
  },
}));

describe('Dashboard Module Integration Tests', () => {
  const secret = process.env.JWT_ACCESS_SECRET || 'test-jwt-access-secret-key-min-32-chars-long';

  const makeToken = (role: string) =>
    jwt.sign({ id: `user-${role}`, email: `${role}@example.com`, role }, secret, { expiresIn: '1h' });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should return House Owner dashboard data for HOUSE_OWNER role', async () => {
    (prisma.user.findUnique as any).mockResolvedValue({ id: 'user-HOUSE_OWNER', role: 'HOUSE_OWNER', isActive: true });
    (prisma.house.findFirst as any).mockResolvedValue({ id: 'house-1', ownerId: 'user-HOUSE_OWNER' });
    (prisma.house.findMany as any).mockResolvedValue([]);
    (prisma.pickupRequest.findFirst as any).mockResolvedValue(null);
    (prisma.pickupRequest.findMany as any).mockResolvedValue([]);
    (prisma.complaint.findMany as any).mockResolvedValue([]);
    (prisma.rewardAccount.findUnique as any).mockResolvedValue({ balancePoints: 100, totalEarned: 120 });

    const res = await request(app)
      .get('/api/v1/dashboard/house-owner')
      .set('Authorization', `Bearer ${makeToken('HOUSE_OWNER')}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.activePickupStatus).toBe('NO_REQUEST');
  });

  it('should return Mayor command center dashboard data for MAYOR role', async () => {
    (prisma.user.findUnique as any).mockResolvedValue({ id: 'user-MAYOR', role: 'MAYOR', isActive: true });
    (prisma.area.count as any).mockResolvedValue(10);
    (prisma.user.count as any).mockResolvedValue(1500);
    (prisma.house.count as any).mockResolvedValue(1200);
    (prisma.manualVan.count as any).mockResolvedValue(45);
    (prisma.sTS.count as any).mockResolvedValue(12);
    (prisma.sTS.aggregate as any).mockResolvedValue({ _sum: { currentWaste: 24000, capacityKg: 120000 } });
    (prisma.truck.count as any).mockResolvedValue(20);
    (prisma.landfill.count as any).mockResolvedValue(2);
    (prisma.complaint.count as any).mockResolvedValue(5);

    const res = await request(app)
      .get('/api/v1/dashboard/mayor')
      .set('Authorization', `Bearer ${makeToken('MAYOR')}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.cityOverview.totalAreas).toBe(10);
  });
});
