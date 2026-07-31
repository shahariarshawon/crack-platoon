import { UserRole } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

import { env } from '../../config/env.js';
import prisma from '../../db/prisma.js';
import { AppError } from '../../utils/customError.js';
import { ApiErrorCode } from '@smart-waste/shared';
import type { CreateStaffInput, LoginInput, RegisterInput } from './auth.schema.js';
import type { UserResponse } from './auth.types.js';

export interface TokenResult {
  user: UserResponse;
  accessToken: string;
  refreshToken: string;
}

export class AuthService {
  private formatUserResponse(user: {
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
    createdAt: Date;
  }): UserResponse {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      avatar: user.avatar,
      isActive: user.isActive,
      areaId: user.areaId,
      stsId: user.stsId,
      landfillId: user.landfillId,
      createdAt: user.createdAt,
    };
  }

  private generateAccessToken(user: { id: string; email: string; role: UserRole }): string {
    return jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      env.JWT_ACCESS_SECRET,
      { expiresIn: (env.JWT_ACCESS_EXPIRES_IN || '15m') as jwt.SignOptions['expiresIn'] }
    );
  }

  private async generateRefreshToken(userId: string): Promise<string> {
    const refreshTokenString = jwt.sign({ id: userId }, env.JWT_REFRESH_SECRET, {
      expiresIn: (env.JWT_REFRESH_EXPIRES_IN || '7d') as jwt.SignOptions['expiresIn'],
    });

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await prisma.refreshToken.create({
      data: {
        token: refreshTokenString,
        userId,
        expiresAt,
      },
    });

    return refreshTokenString;
  }

  public async register(input: RegisterInput): Promise<TokenResult> {
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ email: input.email }, { phone: input.phone }],
      },
    });

    if (existingUser) {
      throw AppError.conflict('User with this email or phone number already exists', ApiErrorCode.DUPLICATE_RESOURCE);
    }

    const hashedPassword = await bcrypt.hash(input.password, 10);

    const user = await prisma.user.create({
      data: {
        name: input.name,
        email: input.email,
        phone: input.phone,
        password: hashedPassword,
        role: UserRole.HOUSE_OWNER,
        areaId: input.areaId,
      },
    });

    // Create reward account and explicit registration bonus transaction
    const rewardAccount = await prisma.rewardAccount.create({
      data: {
        userId: user.id,
        balancePoints: 50,
        totalEarned: 50,
      },
    });

    await prisma.rewardTransaction.create({
      data: {
        rewardAccountId: rewardAccount.id,
        points: 50,
        type: 'REGISTRATION_BONUS',
        description: 'Welcome bonus for joining Smart Waste BD',
        status: 'CREDITED',
        idempotencyKey: `reg-bonus-${user.id}`,
      },
    });

    const accessToken = this.generateAccessToken(user);
    const refreshToken = await this.generateRefreshToken(user.id);

    return {
      user: this.formatUserResponse(user),
      accessToken,
      refreshToken,
    };
  }

  public async createStaff(input: CreateStaffInput): Promise<UserResponse> {
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ email: input.email }, { phone: input.phone }],
      },
    });

    if (existingUser) {
      throw AppError.conflict('Staff with this email or phone number already exists', ApiErrorCode.DUPLICATE_RESOURCE);
    }

    const hashedPassword = await bcrypt.hash(input.password, 10);

    const user = await prisma.user.create({
      data: {
        name: input.name,
        email: input.email,
        phone: input.phone,
        password: hashedPassword,
        role: input.role,
        areaId: input.areaId,
        stsId: input.stsId,
        landfillId: input.landfillId,
      },
    });

    return this.formatUserResponse(user);
  }

  public async login(input: LoginInput): Promise<TokenResult> {
    const user = await prisma.user.findFirst({
      where: {
        OR: [{ email: input.identifier }, { phone: input.identifier }],
      },
    });

    // Use identical invalid credentials error message for both unknown user and wrong password
    if (!user) {
      throw AppError.unauthorized('Invalid credentials', ApiErrorCode.INVALID_CREDENTIALS);
    }

    if (!user.isActive) {
      throw AppError.forbidden('Your account is deactivated. Please contact administration', ApiErrorCode.ACCESS_DENIED);
    }

    const isPasswordValid = await bcrypt.compare(input.password, user.password);

    if (!isPasswordValid) {
      throw AppError.unauthorized('Invalid credentials', ApiErrorCode.INVALID_CREDENTIALS);
    }

    const accessToken = this.generateAccessToken(user);
    const refreshToken = await this.generateRefreshToken(user.id);

    return {
      user: this.formatUserResponse(user),
      accessToken,
      refreshToken,
    };
  }

  public async refreshAccessToken(token: string): Promise<{ accessToken: string; refreshToken: string }> {
    if (!token) {
      throw AppError.unauthorized('Refresh token is required', ApiErrorCode.AUTHENTICATION_REQUIRED);
    }

    try {
      jwt.verify(token, env.JWT_REFRESH_SECRET);
    } catch {
      throw AppError.unauthorized('Invalid or expired refresh token', ApiErrorCode.AUTHENTICATION_REQUIRED);
    }

    const storedToken = await prisma.refreshToken.findUnique({
      where: { token },
      include: { user: true },
    });

    if (!storedToken || storedToken.expiresAt < new Date() || !storedToken.user.isActive) {
      if (storedToken) {
        await prisma.refreshToken.delete({ where: { id: storedToken.id } });
      }
      throw AppError.unauthorized('Invalid or expired refresh token', ApiErrorCode.AUTHENTICATION_REQUIRED);
    }

    // Refresh token rotation: delete old refresh token
    await prisma.refreshToken.delete({ where: { id: storedToken.id } });

    // Issue new access token and new rotated refresh token
    const newAccessToken = this.generateAccessToken(storedToken.user);
    const newRefreshToken = await this.generateRefreshToken(storedToken.user.id);

    return { accessToken: newAccessToken, refreshToken: newRefreshToken };
  }

  public async logout(token: string): Promise<void> {
    if (!token) return;
    await prisma.refreshToken.deleteMany({
      where: { token },
    });
  }

  public async getCurrentUser(userId: string): Promise<UserResponse> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || !user.isActive) {
      throw AppError.notFound('User not found or inactive', ApiErrorCode.RESOURCE_NOT_FOUND);
    }

    return this.formatUserResponse(user);
  }
}

export const authService = new AuthService();
