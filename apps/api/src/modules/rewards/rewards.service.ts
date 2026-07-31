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

    const nextTargetPoints = 500;
    const pointsRemaining = Math.max(0, nextTargetPoints - account.balancePoints);

    return {
      id: account.id,
      userId: account.userId,
      balancePoints: account.balancePoints,
      totalEarned: account.totalEarned,
      streakDays: 5,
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
}

export const rewardsService = new RewardsService();
