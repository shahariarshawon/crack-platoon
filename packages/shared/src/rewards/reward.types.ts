export interface RewardAccountDto {
  id: string;
  userId: string;
  balancePoints: number;
  totalEarned: number;
  streakDays: number;
  nextTargetPoints: number;
  pointsRemaining: number;
}

export interface RewardTransactionDto {
  id: string;
  points: number;
  type: string;
  description: string;
  status: 'PENDING' | 'CREDITED' | 'REDEEMED' | 'EXPIRED';
  createdAt: string;
}
