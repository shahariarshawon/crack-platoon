-- AlterTable RewardTransaction
ALTER TABLE "RewardTransaction" ADD COLUMN IF NOT EXISTS "rewardDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN IF NOT EXISTS "rule" TEXT,
ADD COLUMN IF NOT EXISTS "isApproved" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN IF NOT EXISTS "pickupRequestId" TEXT;

-- Foreign key for pickupRequestId if not exists
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'RewardTransaction_pickupRequestId_fkey') THEN
        ALTER TABLE "RewardTransaction" ADD CONSTRAINT "RewardTransaction_pickupRequestId_fkey" FOREIGN KEY ("pickupRequestId") REFERENCES "PickupRequest"("id") ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;
END $$;

-- AlterTable Complaint
ALTER TABLE "Complaint" ADD COLUMN IF NOT EXISTS "pickupRequestId" TEXT,
ADD COLUMN IF NOT EXISTS "imageUrl" TEXT,
ADD COLUMN IF NOT EXISTS "resolutionNote" TEXT,
ADD COLUMN IF NOT EXISTS "resolvedAt" TIMESTAMP(3),
ADD COLUMN IF NOT EXISTS "reopenedAt" TIMESTAMP(3);

DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'Complaint_pickupRequestId_fkey') THEN
        ALTER TABLE "Complaint" ADD CONSTRAINT "Complaint_pickupRequestId_fkey" FOREIGN KEY ("pickupRequestId") REFERENCES "PickupRequest"("id") ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;
END $$;
