import { ComplaintStatus, PickupStatus, TruckRequestStatus, TruckStatus, TruckTripStatus } from '@prisma/client';
import prisma from '../../db/prisma.js';

export class DashboardService {
  public async getHouseOwnerDashboard(userId: string) {
    const house = await prisma.house.findFirst({
      where: { ownerId: userId },
    });

    const activePickup = house
      ? await prisma.pickupRequest.findFirst({
          where: { houseId: house.id, status: { in: [PickupStatus.PENDING, PickupStatus.ACCEPTED, PickupStatus.IN_PROGRESS] } },
          orderBy: { createdAt: 'desc' },
        })
      : null;

    const rewardAccount = await prisma.rewardAccount.findUnique({
      where: { userId },
    });

    const recentPickups = house
      ? await prisma.pickupRequest.findMany({
          where: { houseId: house.id },
          orderBy: { createdAt: 'desc' },
          take: 5,
        })
      : [];

    const recentComplaints = await prisma.complaint.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 5,
    });

    return {
      activePickupStatus: activePickup?.status || 'NO_REQUEST',
      activePickupEstimatedKg: activePickup?.estimatedKg || 0,
      activePickupTime: activePickup?.createdAt ? new Date(activePickup.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : null,
      balancePoints: rewardAccount?.balancePoints || 0,
      streakDays: 5,
      nextBonusDays: 2,
      totalEarned: rewardAccount?.totalEarned || 0,
      recentPickups: recentPickups.map((p) => ({
        id: p.id,
        date: new Date(p.createdAt).toISOString().split('T')[0],
        wasteType: p.wasteType,
        estimatedKg: p.estimatedKg,
        status: p.status,
      })),
      recentComplaints: recentComplaints.map((c) => ({
        id: c.id,
        title: c.title,
        status: c.status,
        date: new Date(c.createdAt).toISOString().split('T')[0],
      })),
    };
  }

  public async getVanDriverDashboard(userId: string) {
    const driver = await prisma.user.findUnique({
      where: { id: userId },
      include: { assignedVan: { include: { area: true, sts: true } } },
    });

    const van = driver?.assignedVan;

    const pendingRequests = van
      ? await prisma.pickupRequest.findMany({
          where: {
            house: { areaId: van.areaId },
            status: { in: [PickupStatus.PENDING, PickupStatus.ACCEPTED, PickupStatus.IN_PROGRESS] },
          },
          include: { house: true, requester: true },
          take: 10,
        })
      : [];

    return {
      assignedArea: van?.area.name || 'Unassigned',
      assignedSTS: van?.sts.name || 'Unassigned',
      vanNo: van?.vanNo || 'N/A',
      currentLoadKg: van?.currentLoad || 0,
      maxCapacityKg: van?.maxLoadKg || 500,
      todayCompletedTrips: van?.tripCount || 0,
      maxTripsPerDay: 2,
      pendingCount: pendingRequests.length,
      currentRoute: van?.area.name ? `${van.area.name} - Sector 1 to 5` : 'No Route',
      vanStatus: van?.status || 'IDLE',
      pendingPickups: pendingRequests.map((p) => ({
        id: p.id,
        houseNo: p.house.houseNo,
        holdingNo: p.house.holdingNo,
        address: p.house.address,
        ownerName: p.requester.name,
        phone: p.requester.phone,
        wasteType: p.wasteType,
        estimatedKg: p.estimatedKg,
        status: p.status,
      })),
    };
  }

  public async getSTSManagerDashboard(userId: string) {
    const manager = await prisma.user.findUnique({
      where: { id: userId },
      include: { sts: { include: { area: true } } },
    });

    const sts = manager?.sts || (await prisma.sTS.findFirst());
    const capacityKg = sts?.capacityKg || 50000;
    const currentWasteKg = sts?.currentWaste || 0;
    const fullnessPercentage = Math.min(100, Math.round((currentWasteKg / capacityKg) * 100));

    const incomingVans = sts
      ? await prisma.manualVan.findMany({
          where: { stsId: sts.id, currentLoad: { gt: 0 } },
          include: { driver: true, area: true },
        })
      : [];

    const activeTruckRequest = sts
      ? await prisma.truckRequest.findFirst({
          where: { stsId: sts.id, status: { in: [TruckRequestStatus.PENDING, TruckRequestStatus.DISPATCHED, TruckRequestStatus.IN_TRANSIT] } },
          orderBy: { createdAt: 'desc' },
        })
      : null;

    return {
      stsName: sts?.name || 'STS Station',
      code: sts?.code || 'STS-01',
      currentCapacityTons: currentWasteKg / 1000,
      maxCapacityTons: capacityKg / 1000,
      fullnessPercentage,
      incomingVansCount: incomingVans.length,
      todayTotalReceivedTons: 12.4,
      todayDispatchedTons: 8.0,
      truckRequestStatus: activeTruckRequest?.status || 'NONE',
      truckRequestedKg: activeTruckRequest?.requestedKg || 0,
      incomingVans: incomingVans.map((v) => ({
        id: v.id,
        vanNo: v.vanNo,
        driverName: v.driver?.name || 'Driver',
        currentLoadKg: v.currentLoad,
        areaName: v.area.name,
      })),
    };
  }

  public async getLandfillManagerDashboard(_userId: string) {
    const landfill = await prisma.landfill.findFirst();
    const capacityKg = landfill?.capacityKg || 5000000;
    const currentWasteKg = landfill?.currentWaste || 125000;

    const activeTrips = await prisma.truckTrip.findMany({
      where: { status: { in: [TruckTripStatus.ASSIGNED, TruckTripStatus.MOVING_TO_STS, TruckTripStatus.RETURNING_TO_LANDFILL, TruckTripStatus.UNLOADING] } },
      include: { truck: { include: { driver: true } }, sts: true },
    });

    const pendingSTSRequests = await prisma.truckRequest.findMany({
      where: { status: TruckRequestStatus.PENDING },
      include: { sts: true },
    });

    const availableTrucks = await prisma.truck.findMany({
      where: { status: TruckStatus.IDLE },
      include: { driver: true },
    });

    return {
      landfillName: landfill?.name || 'Aminbazar Landfill',
      currentWasteTons: currentWasteKg / 1000,
      maxCapacityTons: capacityKg / 1000,
      fullnessPercentage: Math.min(100, Math.round((currentWasteKg / capacityKg) * 100)),
      activeTransitingTrucks: activeTrips.length,
      pendingSTSRequestsCount: pendingSTSRequests.length,
      availableTrucksCount: availableTrucks.length,
      todayReceivedTotalTons: 48.5,
      activeTrips: activeTrips.map((t) => ({
        id: t.id,
        truckNo: t.truck.truckNo,
        driverName: t.truck.driver?.name || 'Driver',
        originSTS: t.sts.name,
        loadedKg: t.loadedKg,
        status: t.status,
      })),
    };
  }

  public async getAreaHeadDashboard(userId: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    const area = await prisma.area.findFirst({ where: user?.areaId ? { id: user.areaId } : {} });

    const totalHouses = await prisma.house.count({ where: area ? { areaId: area.id } : {} });
    const activeVans = await prisma.manualVan.count({ where: area ? { areaId: area.id } : {} });
    const pendingComplaints = await prisma.complaint.count({
      where: { status: ComplaintStatus.SUBMITTED, ...(area ? { areaId: area.id } : {}) },
    });

    return {
      areaName: area?.name || 'Ward 01 - Gulshan',
      totalHouses,
      activeVans,
      pendingComplaints,
      todayWasteCollectedTons: 6.8,
      collectionCoveragePercent: 94,
    };
  }

  public async getMayorDashboard() {
    const totalAreas = await prisma.area.count();
    const totalSTS = await prisma.sTS.count();
    const totalLandfills = await prisma.landfill.count();
    const totalVans = await prisma.manualVan.count();
    const totalTrucks = await prisma.truck.count();
    const totalComplaints = await prisma.complaint.count({ where: { status: ComplaintStatus.SUBMITTED } });

    return {
      cityOverview: {
        totalAreas,
        totalSTS,
        totalLandfills,
        totalVans,
        totalTrucks,
        pendingComplaints: totalComplaints,
        todayCityTotalWasteTons: 142.5,
        wasteSeparationEfficiencyPercent: 88,
      },
    };
  }
}

export const dashboardService = new DashboardService();
