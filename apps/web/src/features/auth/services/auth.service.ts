import type { AuthSessionDto, LoginInput, RegisterInput, UserDto } from '@smart-waste/shared';

import { api } from '@/lib/api/api-client';
import { ENDPOINTS } from '@/lib/api/endpoints';

export const authService = {
  login: (input: LoginInput): Promise<AuthSessionDto> => {
    return api.post<AuthSessionDto>(ENDPOINTS.auth.login, input);
  },

  register: (input: RegisterInput): Promise<AuthSessionDto> => {
    return api.post<AuthSessionDto>(ENDPOINTS.auth.register, input);
  },

  refreshToken: (): Promise<{ accessToken: string }> => {
    return api.post<{ accessToken: string }>(ENDPOINTS.auth.refresh);
  },

  logout: (): Promise<void> => {
    return api.post<void>(ENDPOINTS.auth.logout);
  },

  getCurrentUser: (): Promise<UserDto> => {
    return api.get<UserDto>(ENDPOINTS.auth.me);
  },
};
