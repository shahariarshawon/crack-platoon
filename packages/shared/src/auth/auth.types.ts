import type { UserRole } from './auth.schema.js';

export interface UserDto {
  id: string;
  email: string;
  name: string;
  phone: string;
  role: UserRole;
  isActive: boolean;
}

export interface AuthSessionDto {
  user: UserDto;
  accessToken: string;
  refreshToken?: string;
}
