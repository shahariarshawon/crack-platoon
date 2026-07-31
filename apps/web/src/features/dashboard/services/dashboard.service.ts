import {
  MOCK_AREA_HEAD_DATA,
  MOCK_HOUSE_OWNER_DATA,
  MOCK_LANDFILL_MANAGER_DATA,
  MOCK_MAYOR_DATA,
  MOCK_NOTIFICATIONS,
  MOCK_STS_MANAGER_DATA,
  MOCK_VAN_DRIVER_DATA,
} from '../data/mock-dashboard-data';
import type {
  AreaHeadDashboardData,
  HouseOwnerDashboardData,
  LandfillManagerDashboardData,
  MayorDashboardData,
  NotificationItem,
  STSManagerDashboardData,
  VanDriverDashboardData,
} from '../types/dashboard.types';

export class DashboardService {
  /**
   * TODO: Fetch House Owner dashboard stats from Express API:
   * GET /api/v1/dashboard/house-owner
   */
  public async getHouseOwnerDashboard(): Promise<HouseOwnerDashboardData> {
    return Promise.resolve(MOCK_HOUSE_OWNER_DATA);
  }

  /**
   * TODO: Fetch Manual Van Driver dashboard stats from Express API:
   * GET /api/v1/dashboard/van-driver
   */
  public async getVanDriverDashboard(): Promise<VanDriverDashboardData> {
    return Promise.resolve(MOCK_VAN_DRIVER_DATA);
  }

  /**
   * TODO: Fetch STS Manager dashboard stats from Express API:
   * GET /api/v1/dashboard/sts-manager
   */
  public async getSTSManagerDashboard(): Promise<STSManagerDashboardData> {
    return Promise.resolve(MOCK_STS_MANAGER_DATA);
  }

  /**
   * TODO: Fetch Landfill Manager dashboard stats from Express API:
   * GET /api/v1/dashboard/landfill-manager
   */
  public async getLandfillManagerDashboard(): Promise<LandfillManagerDashboardData> {
    return Promise.resolve(MOCK_LANDFILL_MANAGER_DATA);
  }

  /**
   * TODO: Fetch Area Head dashboard stats from Express API:
   * GET /api/v1/dashboard/area-head
   */
  public async getAreaHeadDashboard(): Promise<AreaHeadDashboardData> {
    return Promise.resolve(MOCK_AREA_HEAD_DATA);
  }

  /**
   * TODO: Fetch Mayor executive dashboard stats from Express API:
   * GET /api/v1/dashboard/mayor
   */
  public async getMayorDashboard(): Promise<MayorDashboardData> {
    return Promise.resolve(MOCK_MAYOR_DATA);
  }

  /**
   * TODO: Fetch user notifications from Express API:
   * GET /api/v1/notifications
   */
  public async getNotifications(): Promise<NotificationItem[]> {
    return Promise.resolve(MOCK_NOTIFICATIONS);
  }
}

export const dashboardService = new DashboardService();
