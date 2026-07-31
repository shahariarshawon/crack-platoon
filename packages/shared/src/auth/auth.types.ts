import type { UserRole } from './auth.schema.js';

export interface UserDto {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  avatar: string | null;
  isActive: boolean;
  areaId: string | null;
  stsId: string | null;
  landfillId: string | null;
  assignedAssetName?: string;
  createdAt: string;
}

export interface AuthSessionDto {
  user: UserDto;
  accessToken: string;
  refreshToken?: string;
}
