-- Create Enum Types safely if they do not exist
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'SeparationStatus') THEN
        CREATE TYPE "SeparationStatus" AS ENUM ('PROPERLY_SEPARATED', 'IMPROPERLY_SEPARATED', 'UNABLE_TO_VERIFY');
    ELSE
        ALTER TYPE "SeparationStatus" ADD VALUE IF NOT EXISTS 'PROPERLY_SEPARATED';
        ALTER TYPE "SeparationStatus" ADD VALUE IF NOT EXISTS 'IMPROPERLY_SEPARATED';
        ALTER TYPE "SeparationStatus" ADD VALUE IF NOT EXISTS 'UNABLE_TO_VERIFY';
    END IF;
END $$;

DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'WasteType') THEN
        CREATE TYPE "WasteType" AS ENUM ('ORGANIC', 'RECYCLABLE', 'NON_RECYCLABLE', 'HAZARDOUS', 'MIXED', 'UNKNOWN');
    ELSE
        ALTER TYPE "WasteType" ADD VALUE IF NOT EXISTS 'NON_RECYCLABLE';
        ALTER TYPE "WasteType" ADD VALUE IF NOT EXISTS 'UNKNOWN';
    END IF;
END $$;

COMMIT;

-- AlterTable House
ALTER TABLE "House" ADD COLUMN IF NOT EXISTS "latitude" DOUBLE PRECISION,
ADD COLUMN IF NOT EXISTS "longitude" DOUBLE PRECISION;

-- AlterTable HouseQRCode
ALTER TABLE "HouseQRCode" ADD COLUMN IF NOT EXISTS "version" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN IF NOT EXISTS "isActive" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN IF NOT EXISTS "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable PickupRequest
ALTER TABLE "PickupRequest" ADD COLUMN IF NOT EXISTS "separationStatus" "SeparationStatus" NOT NULL DEFAULT 'UNABLE_TO_VERIFY';

-- AlterTable WasteScan
ALTER TABLE "WasteScan" ADD COLUMN IF NOT EXISTS "provider" TEXT NOT NULL DEFAULT 'GEMINI',
ADD COLUMN IF NOT EXISTS "model" TEXT NOT NULL DEFAULT 'gemini-2.5-flash',
ADD COLUMN IF NOT EXISTS "detectedWasteType" "WasteType" NOT NULL DEFAULT 'UNKNOWN',
ADD COLUMN IF NOT EXISTS "separationStatus" "SeparationStatus" NOT NULL DEFAULT 'UNABLE_TO_VERIFY',
ADD COLUMN IF NOT EXISTS "confidence" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS "detectedItems" JSONB,
ADD COLUMN IF NOT EXISTS "separationInstruction" TEXT,
ADD COLUMN IF NOT EXISTS "ownerCorrectedType" "WasteType",
ADD COLUMN IF NOT EXISTS "correctionReason" TEXT,
ALTER COLUMN "qrCode" DROP NOT NULL,
ALTER COLUMN "weightKg" SET DEFAULT 0;

-- AlterTable VanPickup
ALTER TABLE "VanPickup" ADD COLUMN IF NOT EXISTS "vanTripId" TEXT;

-- AlterTable TruckRequest
ALTER TABLE "TruckRequest" ADD COLUMN IF NOT EXISTS "assignedTruckId" TEXT,
ADD COLUMN IF NOT EXISTS "requestedById" TEXT,
ADD COLUMN IF NOT EXISTS "priority" TEXT NOT NULL DEFAULT 'NORMAL',
ADD COLUMN IF NOT EXISTS "notes" TEXT;

-- AlterTable LandfillWasteEntry
ALTER TABLE "LandfillWasteEntry" ADD COLUMN IF NOT EXISTS "truckTripId" TEXT,
ADD COLUMN IF NOT EXISTS "receivedById" TEXT;

-- AlterTable RewardTransaction
ALTER TABLE "RewardTransaction" ADD COLUMN IF NOT EXISTS "idempotencyKey" TEXT,
ADD COLUMN IF NOT EXISTS "approvedById" TEXT,
ADD COLUMN IF NOT EXISTS "approvedAt" TIMESTAMP(3);

-- AlterTable Complaint
ALTER TABLE "Complaint" ADD COLUMN IF NOT EXISTS "assignedToId" TEXT,
ADD COLUMN IF NOT EXISTS "evidenceUrls" JSONB;

-- AlterTable Notification
ALTER TABLE "Notification" ADD COLUMN IF NOT EXISTS "metadata" JSONB,
ADD COLUMN IF NOT EXISTS "idempotencyKey" TEXT;

-- CreateTable QRScanEvent
CREATE TABLE IF NOT EXISTS "QRScanEvent" (
    "id" TEXT NOT NULL,
    "pickupId" TEXT NOT NULL,
    "houseQRCodeId" TEXT NOT NULL,
    "driverId" TEXT NOT NULL,
    "scannedLatitude" DOUBLE PRECISION NOT NULL,
    "scannedLongitude" DOUBLE PRECISION NOT NULL,
    "gpsAccuracy" DOUBLE PRECISION NOT NULL,
    "verifiedSeparation" "SeparationStatus" NOT NULL DEFAULT 'PROPERLY_SEPARATED',
    "collectedKg" DOUBLE PRECISION NOT NULL,
    "scannedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "QRScanEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable LocationPing
CREATE TABLE IF NOT EXISTS "LocationPing" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "vanTripId" TEXT,
    "truckTripId" TEXT,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "accuracy" DOUBLE PRECISION,
    "capturedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LocationPing_pkey" PRIMARY KEY ("id")
);

-- CreateTable PushDevice
CREATE TABLE IF NOT EXISTS "PushDevice" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "platform" TEXT NOT NULL DEFAULT 'WEB',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PushDevice_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "QRScanEvent_pickupId_key" ON "QRScanEvent"("pickupId");
CREATE INDEX IF NOT EXISTS "QRScanEvent_houseQRCodeId_idx" ON "QRScanEvent"("houseQRCodeId");
CREATE INDEX IF NOT EXISTS "QRScanEvent_driverId_idx" ON "QRScanEvent"("driverId");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "LocationPing_userId_idx" ON "LocationPing"("userId");
CREATE INDEX IF NOT EXISTS "LocationPing_vanTripId_idx" ON "LocationPing"("vanTripId");
CREATE INDEX IF NOT EXISTS "LocationPing_truckTripId_idx" ON "LocationPing"("truckTripId");

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "PushDevice_token_key" ON "PushDevice"("token");
CREATE INDEX IF NOT EXISTS "PushDevice_userId_idx" ON "PushDevice"("userId");

-- CreateIndex Unique Idempotency Keys
CREATE UNIQUE INDEX IF NOT EXISTS "RewardTransaction_idempotencyKey_key" ON "RewardTransaction"("idempotencyKey");
CREATE UNIQUE INDEX IF NOT EXISTS "Notification_idempotencyKey_key" ON "Notification"("idempotencyKey");

-- Foreign Keys
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'QRScanEvent_pickupId_fkey') THEN
        ALTER TABLE "QRScanEvent" ADD CONSTRAINT "QRScanEvent_pickupId_fkey" FOREIGN KEY ("pickupId") REFERENCES "PickupRequest"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'QRScanEvent_houseQRCodeId_fkey') THEN
        ALTER TABLE "QRScanEvent" ADD CONSTRAINT "QRScanEvent_houseQRCodeId_fkey" FOREIGN KEY ("houseQRCodeId") REFERENCES "HouseQRCode"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'QRScanEvent_driverId_fkey') THEN
        ALTER TABLE "QRScanEvent" ADD CONSTRAINT "QRScanEvent_driverId_fkey" FOREIGN KEY ("driverId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'LocationPing_userId_fkey') THEN
        ALTER TABLE "LocationPing" ADD CONSTRAINT "LocationPing_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'PushDevice_userId_fkey') THEN
        ALTER TABLE "PushDevice" ADD CONSTRAINT "PushDevice_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END $$;
