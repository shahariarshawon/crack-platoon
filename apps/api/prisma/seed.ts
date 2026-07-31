import { PrismaClient, UserRole, WasteType, SeparationStatus, VanStatus, TruckStatus, PickupStatus, ComplaintStatus, RewardStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting comprehensive database seeding for WasteFlowBD...');

  const passwordHash = await bcrypt.hash('password123', 10);

  // Helper for user upsert to handle email & phone unique constraints safely
  async function upsertUser(data: {
    email: string;
    phone: string;
    name: string;
    password: string;
    role: UserRole;
    areaId?: string;
    stsId?: string;
    landfillId?: string;
  }) {
    const existing = await prisma.user.findFirst({
      where: { OR: [{ email: data.email }, { phone: data.phone }] },
    });
    if (existing) {
      return prisma.user.update({
        where: { id: existing.id },
        data,
      });
    }
    return prisma.user.create({ data });
  }

  // Helper for van upsert handling driverId unique constraint
  async function upsertVan(data: {
    vanNo: string;
    driverId?: string;
    areaId: string;
    stsId: string;
    maxLoadKg: number;
    currentLoad?: number;
    status: VanStatus;
  }) {
    const existing = await prisma.manualVan.findFirst({
      where: { OR: [{ vanNo: data.vanNo }, ...(data.driverId ? [{ driverId: data.driverId }] : [])] },
    });
    if (existing) {
      return prisma.manualVan.update({
        where: { id: existing.id },
        data,
      });
    }
    return prisma.manualVan.create({ data });
  }

  // Helper for truck upsert handling driverId unique constraint
  async function upsertTruck(data: {
    truckNo: string;
    driverId?: string;
    landfillId: string;
    capacityKg: number;
    currentLoad?: number;
    status: TruckStatus;
  }) {
    const existing = await prisma.truck.findFirst({
      where: { OR: [{ truckNo: data.truckNo }, ...(data.driverId ? [{ driverId: data.driverId }] : [])] },
    });
    if (existing) {
      return prisma.truck.update({
        where: { id: existing.id },
        data,
      });
    }
    return prisma.truck.create({ data });
  }

  // Helper for house QR upsert handling code & houseId unique constraints
  async function upsertHouseQR(data: {
    code: string;
    houseId: string;
    version?: number;
    isActive?: boolean;
    qrImage?: string;
  }) {
    const existing = await prisma.houseQRCode.findFirst({
      where: { OR: [{ code: data.code }, { houseId: data.houseId }] },
    });
    if (existing) {
      return prisma.houseQRCode.update({
        where: { id: existing.id },
        data,
      });
    }
    return prisma.houseQRCode.create({ data });
  }

  // 1. Seed Areas (Upsert)
  const areaMirpur = await prisma.area.upsert({
    where: { code: 'AREA-MIR-10' },
    update: { name: 'Mirpur-10', city: 'Dhaka' },
    create: { name: 'Mirpur-10', code: 'AREA-MIR-10', city: 'Dhaka' },
  });

  const areaGulshan = await prisma.area.upsert({
    where: { code: 'AREA-GUL-02' },
    update: { name: 'Gulshan-2', city: 'Dhaka' },
    create: { name: 'Gulshan-2', code: 'AREA-GUL-02', city: 'Dhaka' },
  });

  const areaDhanmondi = await prisma.area.upsert({
    where: { code: 'AREA-DHA-01' },
    update: { name: 'Dhanmondi', city: 'Dhaka' },
    create: { name: 'Dhanmondi', code: 'AREA-DHA-01', city: 'Dhaka' },
  });

  const areaUttara = await prisma.area.upsert({
    where: { code: 'AREA-UTT-03' },
    update: { name: 'Uttara-Sector-3', city: 'Dhaka' },
    create: { name: 'Uttara-Sector-3', code: 'AREA-UTT-03', city: 'Dhaka' },
  });

  console.log('✅ Areas seeded');

  // 2. Seed STS Stations
  const stsMirpur = await prisma.sTS.upsert({
    where: { code: 'STS-MIR-01' },
    update: { name: 'Mirpur STS', capacityKg: 50000, currentWaste: 1500, latitude: 23.8069, longitude: 90.3687 },
    create: { name: 'Mirpur STS', code: 'STS-MIR-01', areaId: areaMirpur.id, capacityKg: 50000, currentWaste: 1500, latitude: 23.8069, longitude: 90.3687 },
  });

  const stsGulshan = await prisma.sTS.upsert({
    where: { code: 'STS-GUL-01' },
    update: { name: 'Gulshan STS', capacityKg: 50000, currentWaste: 1200, latitude: 23.7925, longitude: 90.4078 },
    create: { name: 'Gulshan STS', code: 'STS-GUL-01', areaId: areaGulshan.id, capacityKg: 50000, currentWaste: 1200, latitude: 23.7925, longitude: 90.4078 },
  });

  const stsDhanmondi = await prisma.sTS.upsert({
    where: { code: 'STS-DHA-01' },
    update: { name: 'Dhanmondi STS', capacityKg: 50000, currentWaste: 800, latitude: 23.7461, longitude: 90.3742 },
    create: { name: 'Dhanmondi STS', code: 'STS-DHA-01', areaId: areaDhanmondi.id, capacityKg: 50000, currentWaste: 800, latitude: 23.7461, longitude: 90.3742 },
  });

  console.log('✅ STS Stations seeded');

  // 3. Seed Landfills
  const landfillAminbazar = await prisma.landfill.upsert({
    where: { code: 'LANDFILL-AMINBAZAR' },
    update: { name: 'Aminbazar Landfill', location: 'Savar, Dhaka', capacityKg: 5000000, currentWaste: 250000, latitude: 23.8103, longitude: 90.2801 },
    create: { name: 'Aminbazar Landfill', code: 'LANDFILL-AMINBAZAR', location: 'Savar, Dhaka', capacityKg: 5000000, currentWaste: 250000, latitude: 23.8103, longitude: 90.2801 },
  });

  const landfillMatuail = await prisma.landfill.upsert({
    where: { code: 'LANDFILL-MATUAIL' },
    update: { name: 'Matuail Landfill', location: 'Jatrabari, Dhaka', capacityKg: 5000000, currentWaste: 300000, latitude: 23.7082, longitude: 90.4578 },
    create: { name: 'Matuail Landfill', code: 'LANDFILL-MATUAIL', location: 'Jatrabari, Dhaka', capacityKg: 5000000, currentWaste: 300000, latitude: 23.7082, longitude: 90.4578 },
  });

  console.log('✅ Landfills seeded');

  // 4. Seed Users Across All 7 Canonical Roles
  const mayor = await upsertUser({
    name: 'Mayor Annisul Huq',
    email: 'mayor@smartwaste.gov.bd',
    phone: '01700000001',
    password: passwordHash,
    role: UserRole.MAYOR,
  });

  const areaHeadMirpur = await upsertUser({
    name: 'Rahim Chowdhury (Mirpur Area Head)',
    email: 'areahead.mirpur@smartwaste.gov.bd',
    phone: '01700000002',
    password: passwordHash,
    role: UserRole.AREA_HEAD,
    areaId: areaMirpur.id,
  });

  const stsManagerMirpur = await upsertUser({
    name: 'Kalam Hossain (STS Manager)',
    email: 'sts.mirpur@smartwaste.gov.bd',
    phone: '01700000003',
    password: passwordHash,
    role: UserRole.STS_MANAGER,
    areaId: areaMirpur.id,
    stsId: stsMirpur.id,
  });

  const landfillManagerAminbazar = await upsertUser({
    name: 'Rafiqul Islam (Landfill Manager)',
    email: 'landfill.aminbazar@smartwaste.gov.bd',
    phone: '01700000004',
    password: passwordHash,
    role: UserRole.LANDFILL_MANAGER,
    landfillId: landfillAminbazar.id,
  });

  const vanDriverMirpur = await upsertUser({
    name: 'Jamal Uddin (Van Driver)',
    email: 'vandriver.mirpur@smartwaste.gov.bd',
    phone: '01700000005',
    password: passwordHash,
    role: UserRole.VAN_DRIVER,
    areaId: areaMirpur.id,
    stsId: stsMirpur.id,
  });

  const truckDriverDhaka = await upsertUser({
    name: 'Babul Miah (Truck Driver)',
    email: 'truckdriver.dhaka@smartwaste.gov.bd',
    phone: '01700000006',
    password: passwordHash,
    role: UserRole.TRUCK_DRIVER,
    landfillId: landfillAminbazar.id,
  });

  const houseOwnerMirpur = await upsertUser({
    name: 'Sharmin Akter (House Owner)',
    email: 'citizen.mirpur@smartwaste.gov.bd',
    phone: '01700000007',
    password: passwordHash,
    role: UserRole.HOUSE_OWNER,
    areaId: areaMirpur.id,
  });

  const houseOwnerGulshan = await upsertUser({
    name: 'Tanvir Hossain (Gulshan Citizen)',
    email: 'citizen.gulshan@smartwaste.gov.bd',
    phone: '01700000008',
    password: passwordHash,
    role: UserRole.HOUSE_OWNER,
    areaId: areaGulshan.id,
  });

  console.log('✅ Users for all 7 canonical roles seeded');

  // 5. Seed Manual Vans
  await upsertVan({
    vanNo: 'VAN-MIR-01',
    driverId: vanDriverMirpur.id,
    areaId: areaMirpur.id,
    stsId: stsMirpur.id,
    maxLoadKg: 500,
    currentLoad: 120,
    status: VanStatus.IDLE,
  });

  await upsertVan({
    vanNo: 'VAN-GUL-01',
    areaId: areaGulshan.id,
    stsId: stsGulshan.id,
    maxLoadKg: 500,
    status: VanStatus.IDLE,
  });

  console.log('✅ Manual Vans seeded');

  // 6. Seed Motorized Trucks
  await upsertTruck({
    truckNo: 'TRUCK-DHAKA-101',
    driverId: truckDriverDhaka.id,
    landfillId: landfillAminbazar.id,
    capacityKg: 10000,
    currentLoad: 0,
    status: TruckStatus.IDLE,
  });

  await upsertTruck({
    truckNo: 'TRUCK-DHAKA-102',
    landfillId: landfillMatuail.id,
    capacityKg: 10000,
    status: TruckStatus.IDLE,
  });

  console.log('✅ Trucks seeded');

  // 7. Seed Houses and HouseQRCodes
  const houseMirpur = await prisma.house.findFirst({
    where: { ownerId: houseOwnerMirpur.id, houseNo: 'House #12/A' },
  }) || await prisma.house.create({
    data: {
      houseNo: 'House #12/A',
      holdingNo: 'HOLD-MIR-101',
      address: 'Road 5, Section 10, Mirpur, Dhaka',
      areaId: areaMirpur.id,
      ownerId: houseOwnerMirpur.id,
      latitude: 23.8070,
      longitude: 90.3690,
    },
  });

  await upsertHouseQR({
    code: 'HSE_MIR_101',
    houseId: houseMirpur.id,
    version: 1,
    isActive: true,
    qrImage: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=HSE_MIR_101',
  });

  const houseGulshan = await prisma.house.findFirst({
    where: { ownerId: houseOwnerGulshan.id, houseNo: 'House #45' },
  }) || await prisma.house.create({
    data: {
      houseNo: 'House #45',
      holdingNo: 'HOLD-GUL-202',
      address: 'Road 71, Gulshan-2, Dhaka',
      areaId: areaGulshan.id,
      ownerId: houseOwnerGulshan.id,
      latitude: 23.7930,
      longitude: 90.4080,
    },
  });

  await upsertHouseQR({
    code: 'HSE_GUL_202',
    houseId: houseGulshan.id,
    version: 1,
    isActive: true,
    qrImage: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=HSE_GUL_202',
  });

  console.log('✅ Houses and House QRs seeded');

  // 8. Seed Reward Accounts & Transactions
  const rewardAccount = await prisma.rewardAccount.upsert({
    where: { userId: houseOwnerMirpur.id },
    update: { balancePoints: 120, totalEarned: 150 },
    create: {
      userId: houseOwnerMirpur.id,
      balancePoints: 120,
      totalEarned: 150,
    },
  });

  await prisma.rewardTransaction.upsert({
    where: { idempotencyKey: 'SEED-REWARD-01' },
    update: {},
    create: {
      rewardAccountId: rewardAccount.id,
      points: 20,
      type: 'SEPARATION_BONUS',
      description: 'Awarded for properly separated waste collection',
      status: RewardStatus.CREDITED,
      idempotencyKey: 'SEED-REWARD-01',
    },
  });

  console.log('✅ Reward Account and Transactions seeded');

  // 9. Seed Sample Pickup Requests
  const existingPickup = await prisma.pickupRequest.findFirst({
    where: { houseId: houseMirpur.id, requesterId: houseOwnerMirpur.id, status: PickupStatus.PENDING },
  });

  if (!existingPickup) {
    await prisma.pickupRequest.create({
      data: {
        houseId: houseMirpur.id,
        requesterId: houseOwnerMirpur.id,
        wasteType: WasteType.ORGANIC,
        separationStatus: SeparationStatus.PROPERLY_SEPARATED,
        estimatedKg: 6.5,
        status: PickupStatus.PENDING,
        notes: 'Organic household waste, please collect by 9 AM',
      },
    });
  }

  // 10. Seed Sample Complaints
  const existingComplaint = await prisma.complaint.findFirst({
    where: { userId: houseOwnerMirpur.id, title: 'Uncollected Waste on Road 5' },
  });

  if (!existingComplaint) {
    await prisma.complaint.create({
      data: {
        userId: houseOwnerMirpur.id,
        title: 'Uncollected Waste on Road 5',
        description: 'Waste pickup missed yesterday morning near house #12/A',
        category: 'MISSED_PICKUP',
        areaId: areaMirpur.id,
        status: ComplaintStatus.SUBMITTED,
      },
    });
  }

  // 11. Seed Sample Notifications
  await prisma.notification.upsert({
    where: { idempotencyKey: 'SEED-NOTIF-01' },
    update: {},
    create: {
      userId: houseOwnerMirpur.id,
      title: 'Welcome to WasteFlowBD',
      message: 'Your account is active. Schedule waste pickups and earn rewards for separation!',
      idempotencyKey: 'SEED-NOTIF-01',
    },
  });

  console.log('🎉 Database seeding completed successfully!');
  console.log('Seeded Users Credentials for Testing:');
  console.table([
    { Role: 'MAYOR', Email: 'mayor@smartwaste.gov.bd', Password: 'password123' },
    { Role: 'AREA_HEAD', Email: 'areahead.mirpur@smartwaste.gov.bd', Password: 'password123' },
    { Role: 'STS_MANAGER', Email: 'sts.mirpur@smartwaste.gov.bd', Password: 'password123' },
    { Role: 'LANDFILL_MANAGER', Email: 'landfill.aminbazar@smartwaste.gov.bd', Password: 'password123' },
    { Role: 'VAN_DRIVER', Email: 'vandriver.mirpur@smartwaste.gov.bd', Password: 'password123' },
    { Role: 'TRUCK_DRIVER', Email: 'truckdriver.dhaka@smartwaste.gov.bd', Password: 'password123' },
    { Role: 'HOUSE_OWNER', Email: 'citizen.mirpur@smartwaste.gov.bd', Password: 'password123' },
  ]);
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
