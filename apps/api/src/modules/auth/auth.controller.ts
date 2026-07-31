import type { Request, Response } from 'express';
import { sendSuccess } from '../../utils/apiResponse.js';
import { catchAsync } from '../../utils/catchAsync.js';
import { authService } from './auth.service.js';

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: (process.env.NODE_ENV === 'production' ? 'none' : 'lax') as 'none' | 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

export const register = catchAsync(async (req: Request, res: Response) => {
  const result = await authService.register(req.body);
  res.cookie('refreshToken', result.refreshToken, COOKIE_OPTIONS);
  return sendSuccess({
    res,
    statusCode: 201,
    message: 'User registered successfully',
    data: {
      user: result.user,
      accessToken: result.accessToken,
    },
  });
});

export const createStaff = catchAsync(async (req: Request, res: Response) => {
  const result = await authService.createStaff(req.body);
  return sendSuccess({
    res,
    statusCode: 201,
    message: 'Staff account created successfully',
    data: result,
  });
});

export const login = catchAsync(async (req: Request, res: Response) => {
  const result = await authService.login(req.body);
  res.cookie('refreshToken', result.refreshToken, COOKIE_OPTIONS);
  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Login successful',
    data: {
      user: result.user,
      accessToken: result.accessToken,
    },
  });
});

export const refreshToken = catchAsync(async (req: Request, res: Response) => {
  const token = req.cookies?.refreshToken || req.body?.refreshToken;
  const { accessToken, refreshToken: newRefreshToken } = await authService.refreshAccessToken(token);
  res.cookie('refreshToken', newRefreshToken, COOKIE_OPTIONS);
  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Access token refreshed successfully',
    data: { accessToken },
  });
});

export const logout = catchAsync(async (req: Request, res: Response) => {
  const token = req.cookies?.refreshToken || req.body?.refreshToken;
  if (token) {
    await authService.logout(token);
  }
  res.clearCookie('refreshToken', COOKIE_OPTIONS);
  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Logged out successfully',
    data: { success: true },
  });
});

export const getCurrentUser = catchAsync(async (req: Request, res: Response) => {
  const userId = req.user!.id;
  const result = await authService.getCurrentUser(userId);
  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Current user profile fetched successfully',
    data: result,
  });
});
