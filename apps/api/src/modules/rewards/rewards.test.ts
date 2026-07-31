import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../../app.js';
import prisma from '../../db/prisma.js';

vi.mock('../../db/prisma.js', () => ({
  default: {
    user: {
      findUnique: vi.fn(),
    },
    rewardAccount: {
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    rewardTransaction: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    $transaction: vi.fn((cb) => cb(prisma)),
  },
}));

describe('Rewards Module Integration Tests', () => {
  const secret = process.env.JWT_ACCESS_SECRET || 'test-jwt-access-secret-key-min-32-chars-long';
  const citizenToken = jwt.sign(
    { id: 'citizen-1', email: 'citizen@example.com', role: 'HOUSE_OWNER' },
    secret,
    { expiresIn: '1h' }
  );

  beforeEach(() => {
    vi.clearAllMocks();
    (prisma.user.findUnique as any).mockResolvedValue({
      id: 'citizen-1',
      role: 'HOUSE_OWNER',
      isActive: true,
    });
  });

  it('should fetch citizen reward account details and balance', async () => {
    (prisma.rewardAccount.findUnique as any).mockResolvedValue({
      id: 'account-1',
      userId: 'citizen-1',
      balancePoints: 120,
      totalEarned: 150,
      transactions: [],
    });
    (prisma.rewardTransaction.findMany as any).mockResolvedValue([]);

    const res = await request(app)
      .get('/api/v1/rewards/me')
      .set('Authorization', `Bearer ${citizenToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.balancePoints).toBe(120);
  });

  it('should claim streak bonus successfully', async () => {
    (prisma.rewardAccount.findUnique as any).mockResolvedValue({
      id: 'account-1',
      userId: 'citizen-1',
      balancePoints: 100,
    });
    (prisma.rewardTransaction.findUnique as any).mockResolvedValue(null);
    (prisma.rewardAccount.update as any).mockResolvedValue({ id: 'account-1', balancePoints: 150 });
    (prisma.rewardTransaction.create as any).mockResolvedValue({ id: 'tx-1', points: 50, status: 'CREDITED' });

    const res = await request(app)
      .post('/api/v1/rewards/streak-bonus')
      .set('Authorization', `Bearer ${citizenToken}`)
      .send({ streakType: 'STREAK_7' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('should reject non-admin users from approving reward transactions (403 Access Denied)', async () => {
    const res = await request(app)
      .post('/api/v1/rewards/transactions/tx-1/approve')
      .set('Authorization', `Bearer ${citizenToken}`);

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('ACCESS_DENIED');
  });
});
