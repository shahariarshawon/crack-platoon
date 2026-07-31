-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('MAYOR', 'AREA_HEAD', 'STS_MANAGER', 'LANDFILL_MANAGER', 'HOUSE_OWNER', 'VAN_DRIVER', 'TRUCK_DRIVER');

-- CreateEnum
CREATE TYPE "WasteType" AS ENUM ('ORGANIC', 'INORGANIC', 'HAZARDOUS', 'RECYCLABLE', 'MIXED');

-- CreateEnum
CREATE TYPE "PickupStatus" AS ENUM ('PENDING', 'ACCEPTED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "VanStatus" AS ENUM ('IDLE', 'COLLECTING', 'FULL', 'TRANSITING', 'UNLOADING', 'MAINTENANCE');

-- CreateEnum
CREATE TYPE "TruckStatus" AS ENUM ('IDLE', 'LOADING', 'TRANSITING', 'UNLOADING', 'MAINTENANCE');

-- CreateEnum
CREATE TYPE "ComplaintStatus" AS ENUM ('PENDING', 'IN_PROGRESS', 'RESOLVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "RewardStatus" AS ENUM ('PENDING', 'CREDITED', 'REDEEMED', 'EXPIRED');

-- CreateEnum
CREATE TYPE "DiscrepancyType" AS ENUM ('WEIGHT_MISMATCH', 'TYPE_MISMATCH', 'UNAUTHORIZED_ENTRY');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "role" "UserRole" NOT NULL DEFAULT 'HOUSE_OWNER',
    "avatar" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "areaId" TEXT,
    "stsId" TEXT,
    "landfillId" TEXT,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RefreshToken" (
    "id" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RefreshToken_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Area" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "city" TEXT NOT NULL DEFAULT 'Dhaka',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Area_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "House" (
    "id" TEXT NOT NULL,
    "houseNo" TEXT NOT NULL,
    "holdingNo" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "areaId" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "House_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "STS" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "areaId" TEXT NOT NULL,
    "capacityKg" DOUBLE PRECISION NOT NULL DEFAULT 50000,
    "currentWaste" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "STS_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Landfill" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "capacityKg" DOUBLE PRECISION NOT NULL DEFAULT 500000,
    "currentWaste" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Landfill_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ManualVan" (
    "id" TEXT NOT NULL,
    "vanNo" TEXT NOT NULL,
    "driverId" TEXT,
    "areaId" TEXT NOT NULL,
    "stsId" TEXT NOT NULL,
    "maxLoadKg" DOUBLE PRECISION NOT NULL DEFAULT 500,
    "currentLoad" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "tripCount" INTEGER NOT NULL DEFAULT 0,
    "status" "VanStatus" NOT NULL DEFAULT 'IDLE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ManualVan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Truck" (
    "id" TEXT NOT NULL,
    "truckNo" TEXT NOT NULL,
    "driverId" TEXT,
    "landfillId" TEXT NOT NULL,
    "capacityKg" DOUBLE PRECISION NOT NULL DEFAULT 10000,
    "currentLoad" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "status" "TruckStatus" NOT NULL DEFAULT 'IDLE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Truck_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HouseQRCode" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "houseId" TEXT NOT NULL,
    "qrImage" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "HouseQRCode_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PickupRequest" (
    "id" TEXT NOT NULL,
    "houseId" TEXT NOT NULL,
    "requesterId" TEXT NOT NULL,
    "wasteType" "WasteType" NOT NULL DEFAULT 'MIXED',
    "estimatedKg" DOUBLE PRECISION NOT NULL DEFAULT 5,
    "status" "PickupStatus" NOT NULL DEFAULT 'PENDING',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PickupRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WasteScan" (
    "id" TEXT NOT NULL,
    "houseId" TEXT NOT NULL,
    "scannedById" TEXT NOT NULL,
    "qrCode" TEXT NOT NULL,
    "wasteType" "WasteType" NOT NULL,
    "weightKg" DOUBLE PRECISION NOT NULL,
    "isVerified" BOOLEAN NOT NULL DEFAULT true,
    "aiConfidence" DOUBLE PRECISION,
    "photoUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WasteScan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VanPickup" (
    "id" TEXT NOT NULL,
    "vanId" TEXT NOT NULL,
    "houseId" TEXT NOT NULL,
    "pickupRequestId" TEXT,
    "wasteScanId" TEXT,
    "weightKg" DOUBLE PRECISION NOT NULL,
    "collectedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VanPickup_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VanTrip" (
    "id" TEXT NOT NULL,
    "vanId" TEXT NOT NULL,
    "stsId" TEXT NOT NULL,
    "startTime" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "endTime" TIMESTAMP(3),
    "collectedKg" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "status" "VanStatus" NOT NULL DEFAULT 'COLLECTING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VanTrip_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "STSWasteEntry" (
    "id" TEXT NOT NULL,
    "stsId" TEXT NOT NULL,
    "vanId" TEXT NOT NULL,
    "weightKg" DOUBLE PRECISION NOT NULL,
    "wasteType" "WasteType" NOT NULL DEFAULT 'MIXED',
    "verifiedById" TEXT NOT NULL,
    "enteredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "STSWasteEntry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VanWasteVerification" (
    "id" TEXT NOT NULL,
    "vanTripId" TEXT NOT NULL,
    "stsId" TEXT NOT NULL,
    "reportedKg" DOUBLE PRECISION NOT NULL,
    "verifiedKg" DOUBLE PRECISION NOT NULL,
    "discrepancyKg" DOUBLE PRECISION NOT NULL,
    "isApproved" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VanWasteVerification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TruckRequest" (
    "id" TEXT NOT NULL,
    "stsId" TEXT NOT NULL,
    "requestedKg" DOUBLE PRECISION NOT NULL,
    "urgency" TEXT NOT NULL DEFAULT 'NORMAL',
    "status" "PickupStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TruckRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TruckLoadingRecord" (
    "id" TEXT NOT NULL,
    "truckId" TEXT NOT NULL,
    "stsId" TEXT NOT NULL,
    "weightKg" DOUBLE PRECISION NOT NULL,
    "loadedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TruckLoadingRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TruckTrip" (
    "id" TEXT NOT NULL,
    "truckId" TEXT NOT NULL,
    "stsId" TEXT NOT NULL,
    "landfillId" TEXT NOT NULL,
    "departureTime" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "arrivalTime" TIMESTAMP(3),
    "loadedKg" DOUBLE PRECISION NOT NULL,
    "unloadedKg" DOUBLE PRECISION,
    "status" "TruckStatus" NOT NULL DEFAULT 'TRANSITING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TruckTrip_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TruckDriverHours" (
    "id" TEXT NOT NULL,
    "driverId" TEXT NOT NULL,
    "startTime" TIMESTAMP(3) NOT NULL,
    "endTime" TIMESTAMP(3),
    "totalHours" DOUBLE PRECISION,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TruckDriverHours_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LandfillWasteEntry" (
    "id" TEXT NOT NULL,
    "landfillId" TEXT NOT NULL,
    "truckId" TEXT NOT NULL,
    "grossWeight" DOUBLE PRECISION NOT NULL,
    "netWeight" DOUBLE PRECISION NOT NULL,
    "wasteType" "WasteType" NOT NULL DEFAULT 'MIXED',
    "enteredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LandfillWasteEntry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TruckWasteVerification" (
    "id" TEXT NOT NULL,
    "truckTripId" TEXT NOT NULL,
    "landfillId" TEXT NOT NULL,
    "stsWeight" DOUBLE PRECISION NOT NULL,
    "landfillWeight" DOUBLE PRECISION NOT NULL,
    "discrepancyKg" DOUBLE PRECISION NOT NULL,
    "isApproved" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TruckWasteVerification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RewardAccount" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "balancePoints" INTEGER NOT NULL DEFAULT 0,
    "totalEarned" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RewardAccount_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RewardTransaction" (
    "id" TEXT NOT NULL,
    "rewardAccountId" TEXT NOT NULL,
    "points" INTEGER NOT NULL,
    "type" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "status" "RewardStatus" NOT NULL DEFAULT 'CREDITED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RewardTransaction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Complaint" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "areaId" TEXT,
    "status" "ComplaintStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Complaint_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ComplaintHistory" (
    "id" TEXT NOT NULL,
    "complaintId" TEXT NOT NULL,
    "status" "ComplaintStatus" NOT NULL,
    "comment" TEXT NOT NULL,
    "updatedById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ComplaintHistory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Notification" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "action" TEXT NOT NULL,
    "entity" TEXT NOT NULL,
    "entityId" TEXT,
    "details" JSONB,
    "ipAddress" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WasteDiscrepancy" (
    "id" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "reportedKg" DOUBLE PRECISION NOT NULL,
    "verifiedKg" DOUBLE PRECISION NOT NULL,
    "discrepancyKg" DOUBLE PRECISION NOT NULL,
    "type" "DiscrepancyType" NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'FLAGGED',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WasteDiscrepancy_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "User_phone_key" ON "User"("phone");

-- CreateIndex
CREATE INDEX "User_role_idx" ON "User"("role");

-- CreateIndex
CREATE INDEX "User_email_idx" ON "User"("email");

-- CreateIndex
CREATE INDEX "User_phone_idx" ON "User"("phone");

-- CreateIndex
CREATE UNIQUE INDEX "RefreshToken_token_key" ON "RefreshToken"("token");

-- CreateIndex
CREATE INDEX "RefreshToken_userId_idx" ON "RefreshToken"("userId");

-- CreateIndex
CREATE INDEX "RefreshToken_token_idx" ON "RefreshToken"("token");

-- CreateIndex
CREATE UNIQUE INDEX "Area_name_key" ON "Area"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Area_code_key" ON "Area"("code");

-- CreateIndex
CREATE INDEX "House_areaId_idx" ON "House"("areaId");

-- CreateIndex
CREATE INDEX "House_ownerId_idx" ON "House"("ownerId");

-- CreateIndex
CREATE UNIQUE INDEX "STS_code_key" ON "STS"("code");

-- CreateIndex
CREATE INDEX "STS_areaId_idx" ON "STS"("areaId");

-- CreateIndex
CREATE INDEX "STS_code_idx" ON "STS"("code");

-- CreateIndex
CREATE UNIQUE INDEX "Landfill_code_key" ON "Landfill"("code");

-- CreateIndex
CREATE INDEX "Landfill_code_idx" ON "Landfill"("code");

-- CreateIndex
CREATE UNIQUE INDEX "ManualVan_vanNo_key" ON "ManualVan"("vanNo");

-- CreateIndex
CREATE UNIQUE INDEX "ManualVan_driverId_key" ON "ManualVan"("driverId");

-- CreateIndex
CREATE INDEX "ManualVan_vanNo_idx" ON "ManualVan"("vanNo");

-- CreateIndex
CREATE INDEX "ManualVan_areaId_idx" ON "ManualVan"("areaId");

-- CreateIndex
CREATE INDEX "ManualVan_stsId_idx" ON "ManualVan"("stsId");

-- CreateIndex
CREATE UNIQUE INDEX "Truck_truckNo_key" ON "Truck"("truckNo");

-- CreateIndex
CREATE UNIQUE INDEX "Truck_driverId_key" ON "Truck"("driverId");

-- CreateIndex
CREATE INDEX "Truck_truckNo_idx" ON "Truck"("truckNo");

-- CreateIndex
CREATE INDEX "Truck_landfillId_idx" ON "Truck"("landfillId");

-- CreateIndex
CREATE UNIQUE INDEX "HouseQRCode_code_key" ON "HouseQRCode"("code");

-- CreateIndex
CREATE UNIQUE INDEX "HouseQRCode_houseId_key" ON "HouseQRCode"("houseId");

-- CreateIndex
CREATE INDEX "HouseQRCode_code_idx" ON "HouseQRCode"("code");

-- CreateIndex
CREATE INDEX "PickupRequest_houseId_idx" ON "PickupRequest"("houseId");

-- CreateIndex
CREATE INDEX "PickupRequest_requesterId_idx" ON "PickupRequest"("requesterId");

-- CreateIndex
CREATE INDEX "PickupRequest_status_idx" ON "PickupRequest"("status");

-- CreateIndex
CREATE INDEX "WasteScan_houseId_idx" ON "WasteScan"("houseId");

-- CreateIndex
CREATE INDEX "WasteScan_scannedById_idx" ON "WasteScan"("scannedById");

-- CreateIndex
CREATE UNIQUE INDEX "VanPickup_pickupRequestId_key" ON "VanPickup"("pickupRequestId");

-- CreateIndex
CREATE UNIQUE INDEX "VanPickup_wasteScanId_key" ON "VanPickup"("wasteScanId");

-- CreateIndex
CREATE INDEX "VanPickup_vanId_idx" ON "VanPickup"("vanId");

-- CreateIndex
CREATE INDEX "VanPickup_houseId_idx" ON "VanPickup"("houseId");

-- CreateIndex
CREATE INDEX "VanTrip_vanId_idx" ON "VanTrip"("vanId");

-- CreateIndex
CREATE INDEX "VanTrip_stsId_idx" ON "VanTrip"("stsId");

-- CreateIndex
CREATE INDEX "STSWasteEntry_stsId_idx" ON "STSWasteEntry"("stsId");

-- CreateIndex
CREATE INDEX "STSWasteEntry_vanId_idx" ON "STSWasteEntry"("vanId");

-- CreateIndex
CREATE INDEX "VanWasteVerification_vanTripId_idx" ON "VanWasteVerification"("vanTripId");

-- CreateIndex
CREATE INDEX "VanWasteVerification_stsId_idx" ON "VanWasteVerification"("stsId");

-- CreateIndex
CREATE INDEX "TruckRequest_stsId_idx" ON "TruckRequest"("stsId");

-- CreateIndex
CREATE INDEX "TruckLoadingRecord_truckId_idx" ON "TruckLoadingRecord"("truckId");

-- CreateIndex
CREATE INDEX "TruckLoadingRecord_stsId_idx" ON "TruckLoadingRecord"("stsId");

-- CreateIndex
CREATE INDEX "TruckTrip_truckId_idx" ON "TruckTrip"("truckId");

-- CreateIndex
CREATE INDEX "TruckTrip_stsId_idx" ON "TruckTrip"("stsId");

-- CreateIndex
CREATE INDEX "TruckTrip_landfillId_idx" ON "TruckTrip"("landfillId");

-- CreateIndex
CREATE INDEX "TruckDriverHours_driverId_idx" ON "TruckDriverHours"("driverId");

-- CreateIndex
CREATE INDEX "LandfillWasteEntry_landfillId_idx" ON "LandfillWasteEntry"("landfillId");

-- CreateIndex
CREATE INDEX "LandfillWasteEntry_truckId_idx" ON "LandfillWasteEntry"("truckId");

-- CreateIndex
CREATE INDEX "TruckWasteVerification_truckTripId_idx" ON "TruckWasteVerification"("truckTripId");

-- CreateIndex
CREATE INDEX "TruckWasteVerification_landfillId_idx" ON "TruckWasteVerification"("landfillId");

-- CreateIndex
CREATE UNIQUE INDEX "RewardAccount_userId_key" ON "RewardAccount"("userId");

-- CreateIndex
CREATE INDEX "RewardAccount_userId_idx" ON "RewardAccount"("userId");

-- CreateIndex
CREATE INDEX "RewardTransaction_rewardAccountId_idx" ON "RewardTransaction"("rewardAccountId");

-- CreateIndex
CREATE INDEX "Complaint_userId_idx" ON "Complaint"("userId");

-- CreateIndex
CREATE INDEX "Complaint_status_idx" ON "Complaint"("status");

-- CreateIndex
CREATE INDEX "ComplaintHistory_complaintId_idx" ON "ComplaintHistory"("complaintId");

-- CreateIndex
CREATE INDEX "Notification_userId_idx" ON "Notification"("userId");

-- CreateIndex
CREATE INDEX "AuditLog_userId_idx" ON "AuditLog"("userId");

-- CreateIndex
CREATE INDEX "AuditLog_action_idx" ON "AuditLog"("action");

-- CreateIndex
CREATE INDEX "WasteDiscrepancy_type_idx" ON "WasteDiscrepancy"("type");

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_areaId_fkey" FOREIGN KEY ("areaId") REFERENCES "Area"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_stsId_fkey" FOREIGN KEY ("stsId") REFERENCES "STS"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_landfillId_fkey" FOREIGN KEY ("landfillId") REFERENCES "Landfill"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RefreshToken" ADD CONSTRAINT "RefreshToken_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "House" ADD CONSTRAINT "House_areaId_fkey" FOREIGN KEY ("areaId") REFERENCES "Area"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "House" ADD CONSTRAINT "House_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "STS" ADD CONSTRAINT "STS_areaId_fkey" FOREIGN KEY ("areaId") REFERENCES "Area"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ManualVan" ADD CONSTRAINT "ManualVan_driverId_fkey" FOREIGN KEY ("driverId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ManualVan" ADD CONSTRAINT "ManualVan_areaId_fkey" FOREIGN KEY ("areaId") REFERENCES "Area"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ManualVan" ADD CONSTRAINT "ManualVan_stsId_fkey" FOREIGN KEY ("stsId") REFERENCES "STS"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Truck" ADD CONSTRAINT "Truck_driverId_fkey" FOREIGN KEY ("driverId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Truck" ADD CONSTRAINT "Truck_landfillId_fkey" FOREIGN KEY ("landfillId") REFERENCES "Landfill"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HouseQRCode" ADD CONSTRAINT "HouseQRCode_houseId_fkey" FOREIGN KEY ("houseId") REFERENCES "House"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PickupRequest" ADD CONSTRAINT "PickupRequest_houseId_fkey" FOREIGN KEY ("houseId") REFERENCES "House"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PickupRequest" ADD CONSTRAINT "PickupRequest_requesterId_fkey" FOREIGN KEY ("requesterId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WasteScan" ADD CONSTRAINT "WasteScan_houseId_fkey" FOREIGN KEY ("houseId") REFERENCES "House"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WasteScan" ADD CONSTRAINT "WasteScan_scannedById_fkey" FOREIGN KEY ("scannedById") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VanPickup" ADD CONSTRAINT "VanPickup_vanId_fkey" FOREIGN KEY ("vanId") REFERENCES "ManualVan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VanPickup" ADD CONSTRAINT "VanPickup_houseId_fkey" FOREIGN KEY ("houseId") REFERENCES "House"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VanPickup" ADD CONSTRAINT "VanPickup_pickupRequestId_fkey" FOREIGN KEY ("pickupRequestId") REFERENCES "PickupRequest"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VanPickup" ADD CONSTRAINT "VanPickup_wasteScanId_fkey" FOREIGN KEY ("wasteScanId") REFERENCES "WasteScan"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VanTrip" ADD CONSTRAINT "VanTrip_vanId_fkey" FOREIGN KEY ("vanId") REFERENCES "ManualVan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VanTrip" ADD CONSTRAINT "VanTrip_stsId_fkey" FOREIGN KEY ("stsId") REFERENCES "STS"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "STSWasteEntry" ADD CONSTRAINT "STSWasteEntry_stsId_fkey" FOREIGN KEY ("stsId") REFERENCES "STS"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "STSWasteEntry" ADD CONSTRAINT "STSWasteEntry_vanId_fkey" FOREIGN KEY ("vanId") REFERENCES "ManualVan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "STSWasteEntry" ADD CONSTRAINT "STSWasteEntry_verifiedById_fkey" FOREIGN KEY ("verifiedById") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VanWasteVerification" ADD CONSTRAINT "VanWasteVerification_vanTripId_fkey" FOREIGN KEY ("vanTripId") REFERENCES "VanTrip"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VanWasteVerification" ADD CONSTRAINT "VanWasteVerification_stsId_fkey" FOREIGN KEY ("stsId") REFERENCES "STS"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TruckRequest" ADD CONSTRAINT "TruckRequest_stsId_fkey" FOREIGN KEY ("stsId") REFERENCES "STS"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TruckLoadingRecord" ADD CONSTRAINT "TruckLoadingRecord_truckId_fkey" FOREIGN KEY ("truckId") REFERENCES "Truck"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TruckLoadingRecord" ADD CONSTRAINT "TruckLoadingRecord_stsId_fkey" FOREIGN KEY ("stsId") REFERENCES "STS"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TruckTrip" ADD CONSTRAINT "TruckTrip_truckId_fkey" FOREIGN KEY ("truckId") REFERENCES "Truck"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TruckTrip" ADD CONSTRAINT "TruckTrip_stsId_fkey" FOREIGN KEY ("stsId") REFERENCES "STS"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TruckTrip" ADD CONSTRAINT "TruckTrip_landfillId_fkey" FOREIGN KEY ("landfillId") REFERENCES "Landfill"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TruckDriverHours" ADD CONSTRAINT "TruckDriverHours_driverId_fkey" FOREIGN KEY ("driverId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LandfillWasteEntry" ADD CONSTRAINT "LandfillWasteEntry_landfillId_fkey" FOREIGN KEY ("landfillId") REFERENCES "Landfill"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LandfillWasteEntry" ADD CONSTRAINT "LandfillWasteEntry_truckId_fkey" FOREIGN KEY ("truckId") REFERENCES "Truck"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TruckWasteVerification" ADD CONSTRAINT "TruckWasteVerification_truckTripId_fkey" FOREIGN KEY ("truckTripId") REFERENCES "TruckTrip"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TruckWasteVerification" ADD CONSTRAINT "TruckWasteVerification_landfillId_fkey" FOREIGN KEY ("landfillId") REFERENCES "Landfill"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RewardAccount" ADD CONSTRAINT "RewardAccount_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RewardTransaction" ADD CONSTRAINT "RewardTransaction_rewardAccountId_fkey" FOREIGN KEY ("rewardAccountId") REFERENCES "RewardAccount"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Complaint" ADD CONSTRAINT "Complaint_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Complaint" ADD CONSTRAINT "Complaint_areaId_fkey" FOREIGN KEY ("areaId") REFERENCES "Area"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ComplaintHistory" ADD CONSTRAINT "ComplaintHistory_complaintId_fkey" FOREIGN KEY ("complaintId") REFERENCES "Complaint"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ComplaintHistory" ADD CONSTRAINT "ComplaintHistory_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
