import { describe, it, expect } from 'vitest';
import jwt from 'jsonwebtoken';

describe('Auth Unit Tests', () => {
  const secret = 'test-jwt-secret-key-min-32-chars-long';

  it('should sign and verify JWT access token correctly', () => {
    const payload = { id: 'user-123', email: 'test@example.com', role: 'HOUSE_OWNER' };
    const token = jwt.sign(payload, secret, { expiresIn: '15m' });

    expect(token).toBeDefined();
    const decoded = jwt.verify(token, secret) as typeof payload;
    expect(decoded.id).toBe('user-123');
    expect(decoded.email).toBe('test@example.com');
    expect(decoded.role).toBe('HOUSE_OWNER');
  });

  it('should reject invalid or expired JWT token', () => {
    const invalidToken = 'invalid.jwt.token';
    expect(() => jwt.verify(invalidToken, secret)).toThrow();
  });
});
