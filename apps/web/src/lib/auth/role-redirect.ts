import type { UserRole } from '@/types/auth';

export function getRoleDashboardPath(role: UserRole): string {
  switch (role) {
    case 'HOUSE_OWNER':
      return '/dashboard/house-owner';
    case 'VAN_DRIVER':
      return '/dashboard/van-driver';
    case 'STS_MANAGER':
      return '/dashboard/sts-manager';
    case 'LANDFILL_MANAGER':
      return '/dashboard/landfill-manager';
    case 'AREA_HEAD':
      return '/dashboard/area-head';
    case 'MAYOR':
      return '/dashboard/mayor';
    case 'TRUCK_DRIVER':
      return '/dashboard/landfill-manager';
    default:
      return '/dashboard/house-owner';
  }
}

export function canAccessRoute(role: UserRole, pathname: string): boolean {
  if (pathname === '/dashboard') return true;

  const rolePrefixMap: Record<UserRole, string> = {
    HOUSE_OWNER: '/dashboard/house-owner',
    VAN_DRIVER: '/dashboard/van-driver',
    STS_MANAGER: '/dashboard/sts-manager',
    LANDFILL_MANAGER: '/dashboard/landfill-manager',
    AREA_HEAD: '/dashboard/area-head',
    MAYOR: '/dashboard/mayor',
    TRUCK_DRIVER: '/dashboard/landfill-manager',
  };

  const allowedPrefix = rolePrefixMap[role];
  return allowedPrefix ? pathname.startsWith(allowedPrefix) : false;
}
