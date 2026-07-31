import { z } from 'zod';

export const UserRoleEnum = z.enum([
  'MAYOR',
  'AREA_HEAD',
  'STS_MANAGER',
  'LANDFILL_MANAGER',
  'HOUSE_OWNER',
  'VAN_DRIVER',
  'TRUCK_DRIVER',
]);

export type UserRole = z.infer<typeof UserRoleEnum>;

export const loginSchema = z.object({
  identifier: z.string().min(1, 'Phone or Email is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(11, 'Phone number must be at least 11 digits'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  areaId: z.string().optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;

export const refreshTokenSchema = z.object({
  refreshToken: z.string().optional(),
});

export type RefreshTokenInput = z.infer<typeof refreshTokenSchema>;
