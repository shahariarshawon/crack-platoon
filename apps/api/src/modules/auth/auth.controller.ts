import type { Request, Response } from 'express';

import { sendSuccess } from '../../utils/apiResponse.js';
import { catchAsync } from '../../utils/catchAsync.js';
import { authService } from './auth.service.js';

export const register = catchAsync(async (req: Request, res: Response) => {
  const result = await authService.register(req.body);
  return sendSuccess({
    res,
    statusCode: 201,
    message: 'User registered successfully',
    data: result,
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
  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Login successful',
    data: result,
  });
});

export const refreshToken = catchAsync(async (req: Request, res: Response) => {
  const { refreshToken: token } = req.body;
  const accessToken = await authService.refreshAccessToken(token);
  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Access token refreshed successfully',
    data: { accessToken },
  });
});

export const logout = catchAsync(async (req: Request, res: Response) => {
  const { refreshToken: token } = req.body;
  if (token) {
    await authService.logout(token);
  }
  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Logged out successfully',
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
