'use client';

import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/lib/query/query-keys';
import { dashboardService } from '../services/dashboard.service';

export function useHouseOwnerDashboard() {
  return useQuery({
    queryKey: queryKeys.dashboard.houseOwner,
    queryFn: dashboardService.getHouseOwnerDashboard,
  });
}

export function useVanDriverDashboard() {
  return useQuery({
    queryKey: queryKeys.dashboard.vanDriver,
    queryFn: dashboardService.getVanDriverDashboard,
  });
}

export function useSTSManagerDashboard() {
  return useQuery({
    queryKey: queryKeys.dashboard.stsManager,
    queryFn: dashboardService.getSTSManagerDashboard,
  });
}

export function useLandfillManagerDashboard() {
  return useQuery({
    queryKey: queryKeys.dashboard.landfillManager,
    queryFn: dashboardService.getLandfillManagerDashboard,
  });
}

export function useAreaHeadDashboard() {
  return useQuery({
    queryKey: queryKeys.dashboard.areaHead,
    queryFn: dashboardService.getAreaHeadDashboard,
  });
}

export function useMayorDashboard() {
  return useQuery({
    queryKey: queryKeys.dashboard.mayor,
    queryFn: dashboardService.getMayorDashboard,
  });
}
