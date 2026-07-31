import { UserRole } from '@prisma/client';
import { ApiErrorCode } from '@smart-waste/shared';
import prisma from '../../db/prisma.js';
import { AppError } from '../../utils/customError.js';

export class RewardsService {
  public async getMyRewardAccount(userId: string) {
    let account = await prisma.rewardAccount.findUnique({
      where: { userId },
      include: {
        transactions: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
    });

    if (!account) {
      account = await prisma.rewardAccount.create({
        data: {
          userId,
          balancePoints: 50,
          totalEarned: 50,
        },
        include: {
          transactions: {
            orderBy: { createdAt: 'desc' },
            take: 10,
          },
        },
      });
    }

    // Dynamic streak calculation based on consecutive successful reward transactions
    const separationRewards = await prisma.rewardTransaction.findMany({
      where: {
        rewardAccountId: account.id,
        type: { in: ['PICKUP_REWARD', 'SEPARATION_BONUS'] },
      },
      orderBy: { createdAt: 'desc' },
      take: 30,
    });

    const streakDays = Math.min(30, separationRewards.length);
    const nextTargetPoints = 500;
    const pointsRemaining = Math.max(0, nextTargetPoints - account.balancePoints);

    return {
      id: account.id,
      userId: account.userId,
      balancePoints: account.balancePoints,
      totalEarned: account.totalEarned,
      streakDays,
      nextTargetPoints,
      pointsRemaining,
      transactions: account.transactions,
    };
  }

  public async getTransactions(userId: string) {
    const account = await prisma.rewardAccount.findUnique({
      where: { userId },
    });

    if (!account) {
      return [];
    }

    return prisma.rewardTransaction.findMany({
      where: { rewardAccountId: account.id },
      orderBy: { createdAt: 'desc' },
    });
  }

  public async claimStreakBonus(userId: string, input: { streakType: 'STREAK_7' | 'STREAK_30' }) {
    const account = await prisma.rewardAccount.findUnique({ where: { userId } });
    if (!account) {
      throw AppError.notFound('Reward account not found', ApiErrorCode.RESOURCE_NOT_FOUND);
    }

    const bonusPoints = input.streakType === 'STREAK_30' ? 200 : 50;
    const idempotencyKey = `streak-${input.streakType}-${userId}-${new Date().toISOString().substring(0, 10)}`;

    const existingClaim = await prisma.rewardTransaction.findUnique({
      where: { idempotencyKey },
    });

    if (existingClaim) {
      throw AppError.conflict(
        `Streak bonus ${input.streakType} already claimed for today`,
        ApiErrorCode.DUPLICATE_RESOURCE
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      const updatedAccount = await tx.rewardAccount.update({
        where: { id: account.id },
        data: {
          balancePoints: { increment: bonusPoints },
          totalEarned: { increment: bonusPoints },
        },
      });

      const txRecord = await tx.rewardTransaction.create({
        data: {
          rewardAccountId: account.id,
          points: bonusPoints,
          type: input.streakType === 'STREAK_30' ? 'STREAK_BONUS_30' : 'STREAK_BONUS_7',
          description: `Claimed ${input.streakType === 'STREAK_30' ? '30-Day' : '7-Day'} continuous waste separation streak bonus!`,
          idempotencyKey,
          status: 'CREDITED',
        },
      });

      return { account: updatedAccount, transaction: txRecord };
    });

    return result;
  }

  public async approveRewardTransaction(approverId: string, transactionId: string) {
    const tx = await prisma.rewardTransaction.findUnique({ where: { id: transactionId } });
    if (!tx) {
      throw AppError.notFound('Reward transaction not found', ApiErrorCode.RESOURCE_NOT_FOUND);
    }

    if (tx.isApproved) {
      return tx;
    }

    return prisma.rewardTransaction.update({
      where: { id: transactionId },
      data: {
        isApproved: true,
        approvedById: approverId,
        approvedAt: new Date(),
        status: 'CREDITED',
      },
    });
  }
}

export const rewardsService = new RewardsService();
