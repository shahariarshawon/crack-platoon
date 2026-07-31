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
