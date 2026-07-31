import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../../app.js';
import prisma from '../../db/prisma.js';

vi.mock('../../db/prisma.js', () => ({
  default: {
    user: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    refreshToken: {
      findUnique: vi.fn(),
      create: vi.fn(),
      delete: vi.fn(),
      deleteMany: vi.fn(),
    },
  },
}));

describe('Auth Module Integration Tests', () => {
  const secret = process.env.JWT_ACCESS_SECRET || 'test-jwt-access-secret-key-min-32-chars-long';

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should sign and verify JWT access token correctly', () => {
    const payload = { id: 'user-123', email: 'test@example.com', role: 'HOUSE_OWNER' };
    const token = jwt.sign(payload, secret, { expiresIn: '15m' });

    expect(token).toBeDefined();
    const decoded = jwt.verify(token, secret) as typeof payload;
    expect(decoded.id).toBe('user-123');
    expect(decoded.email).toBe('test@example.com');
    expect(decoded.role).toBe('HOUSE_OWNER');
  });

  it('should reject requests to protected routes when authentication header is missing', async () => {
    const res = await request(app).get('/api/v1/auth/me');

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toBeDefined();
    expect(res.body.error.code).toBe('AUTHENTICATION_REQUIRED');
  });

  it('should reject requests when invalid JWT token is supplied', async () => {
    const res = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', 'Bearer invalid-token-string');

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('should return user profile when valid token is supplied', async () => {
    const mockUser = {
      id: 'user-101',
      email: 'citizen@wasteflow.bd',
      name: 'Rahim Ahmed',
      role: 'HOUSE_OWNER',
      phone: '+8801700000000',
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    (prisma.user.findUnique as any).mockResolvedValue(mockUser);

    const token = jwt.sign(
      { id: mockUser.id, email: mockUser.email, role: mockUser.role },
      secret,
      { expiresIn: '1h' }
    );

    const res = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.id).toBe('user-101');
    expect(res.body.data.email).toBe('citizen@wasteflow.bd');
  });
});
