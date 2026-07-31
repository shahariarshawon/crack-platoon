import { PrismaClient, UserRole, WasteType, VanStatus, TruckStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Clean existing data
  await prisma.auditLog.deleteMany();
  await prisma.rewardTransaction.deleteMany();
  await prisma.rewardAccount.deleteMany();
  await prisma.wasteScan.deleteMany();
  await prisma.vanPickup.deleteMany();
  await prisma.pickupRequest.deleteMany();
  await prisma.houseQRCode.deleteMany();
  await prisma.house.deleteMany();
  await prisma.manualVan.deleteMany();
  await prisma.truckLoadingRecord.deleteMany();
  await prisma.truckTrip.deleteMany();
  await prisma.truck.deleteMany();
  await prisma.sTSWasteEntry.deleteMany();
  await prisma.sTS.deleteMany();
  await prisma.landfill.deleteMany();
  await prisma.user.deleteMany();
  await prisma.area.deleteMany();

  // 1. Create Area
  const area1 = await prisma.area.create({
    data: {
      name: 'Ward 01 - Gulshan',
      code: 'WARD-01',
      city: 'Dhaka',
    },
  });

  // 2. Create STS Station
  const sts1 = await prisma.sTS.create({
    data: {
      name: 'STS Gulshan 01',
      code: 'STS-GUL-01',
      areaId: area1.id,
      capacityKg: 50000,
      currentWaste: 1250,
      latitude: 23.7925,
      longitude: 90.4078,
    },
  });

  // 3. Create Landfill
  const landfill1 = await prisma.landfill.create({
    data: {
      name: 'Aminbazar Landfill',
      code: 'LANDFILL-AMINBAZAR',
      location: 'Savar, Dhaka',
      capacityKg: 5000000,
      currentWaste: 125000,
      latitude: 23.8103,
      longitude: 90.2801,
    },
  });

  // 4. Create Users (Demo Users for all roles with valid bcrypt hash for 'password123')
  const passwordHash = await bcrypt.hash('password123', 10);

  // Mayor
  const mayor = await prisma.user.create({
    data: {
      name: 'Mayor Annisul Huq',
      email: 'mayor@smartwaste.gov.bd',
      phone: '01700000001',
      password: passwordHash,
      role: UserRole.MAYOR,
    },
  });

  // Area Head
  const areaHead = await prisma.user.create({
    data: {
      name: 'Rahim Chowdhury (Area Head)',
      email: 'areahead.ward1@smartwaste.gov.bd',
      phone: '01700000002',
      password: passwordHash,
      role: UserRole.AREA_HEAD,
      areaId: area1.id,
    },
  });

  // STS Manager
  const stsManager = await prisma.user.create({
    data: {
      name: 'Kalam Hossain (STS Manager)',
      email: 'sts.manager1@smartwaste.gov.bd',
      phone: '01700000003',
      password: passwordHash,
      role: UserRole.STS_MANAGER,
      areaId: area1.id,
      stsId: sts1.id,
    },
  });

  // Landfill Manager
  const landfillManager = await prisma.user.create({
    data: {
      name: 'Rafiqul Islam (Landfill Manager)',
      email: 'landfill.manager1@smartwaste.gov.bd',
      phone: '01700000004',
      password: passwordHash,
      role: UserRole.LANDFILL_MANAGER,
      landfillId: landfill1.id,
    },
  });

  // Van Driver
  const vanDriver = await prisma.user.create({
    data: {
      name: 'Jamal Uddin (Van Driver)',
      email: 'vandriver1@smartwaste.gov.bd',
      phone: '01700000005',
      password: passwordHash,
      role: UserRole.VAN_DRIVER,
      areaId: area1.id,
      stsId: sts1.id,
    },
  });

  // Truck Driver
  const truckDriver = await prisma.user.create({
    data: {
      name: 'Babul Miah (Truck Driver)',
      email: 'truckdriver1@smartwaste.gov.bd',
      phone: '01700000006',
      password: passwordHash,
      role: UserRole.TRUCK_DRIVER,
      landfillId: landfill1.id,
    },
  });

  // House Owner
  const houseOwner = await prisma.user.create({
    data: {
      name: 'Sharmin Akter (House Owner)',
      email: 'citizen1@smartwaste.gov.bd',
      phone: '01700000007',
      password: passwordHash,
      role: UserRole.HOUSE_OWNER,
      areaId: area1.id,
    },
  });

  // 5. Create Manual Van
  const van = await prisma.manualVan.create({
    data: {
      vanNo: 'VAN-GUL-01',
      driverId: vanDriver.id,
      areaId: area1.id,
      stsId: sts1.id,
      maxLoadKg: 500,
      currentLoad: 120,
      tripCount: 3,
      status: VanStatus.COLLECTING,
    },
  });

  // 6. Create Truck
  const truck = await prisma.truck.create({
    data: {
      truckNo: 'TRUCK-DHAKA-101',
      driverId: truckDriver.id,
      landfillId: landfill1.id,
      capacityKg: 10000,
      currentLoad: 0,
      status: TruckStatus.IDLE,
    },
  });

  // 7. Create House & Unique QR Code
  const house = await prisma.house.create({
    data: {
      houseNo: 'House #12/A',
      holdingNo: 'HOLD-8823',
      address: 'Road #4, Block B, Gulshan 1',
      areaId: area1.id,
      ownerId: houseOwner.id,
    },
  });

  const houseQr = await prisma.houseQRCode.create({
    data: {
      code: 'QR-GUL-001',
      houseId: house.id,
      qrImage: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=QR-GUL-001',
    },
  });

  // 8. Create Citizen Reward Account & Initial Points
  const rewardAccount = await prisma.rewardAccount.create({
    data: {
      userId: houseOwner.id,
      balancePoints: 150,
      totalEarned: 150,
    },
  });

  await prisma.rewardTransaction.create({
    data: {
      rewardAccountId: rewardAccount.id,
      points: 50,
      type: 'SEPARATION_BONUS',
      description: 'Reward for organic and inorganic waste separation',
    },
  });

  // 9. Sample Pickup Request & Waste Scan
  const pickup = await prisma.pickupRequest.create({
    data: {
      houseId: house.id,
      requesterId: houseOwner.id,
      wasteType: WasteType.ORGANIC,
      estimatedKg: 8.5,
      notes: 'Please collect before 10 AM',
    },
  });

  await prisma.wasteScan.create({
    data: {
      houseId: house.id,
      scannedById: vanDriver.id,
      qrCode: houseQr.code,
      wasteType: WasteType.ORGANIC,
      weightKg: 8.2,
      isVerified: true,
      aiConfidence: 0.96,
    },
  });

  console.log('Database seeding completed successfully!');
  console.log({
    mayor: mayor.email,
    areaHead: areaHead.email,
    stsManager: stsManager.email,
    landfillManager: landfillManager.email,
    vanDriver: vanDriver.email,
    truckDriver: truckDriver.email,
    houseOwner: houseOwner.email,
  });
}

main()
  .catch((e) => {
    console.error('Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
