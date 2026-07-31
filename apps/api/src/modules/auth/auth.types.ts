import type { UserRole } from '@prisma/client';

export interface UserResponse {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  avatar?: string | null;
  isActive: boolean;
  areaId?: string | null;
  stsId?: string | null;
  landfillId?: string | null;
  createdAt: Date;
}

export interface LoginResponse {
  user: UserResponse;
  accessToken: string;
  refreshToken: string;
}

export interface RefreshTokenResponse {
  accessToken: string;
}
