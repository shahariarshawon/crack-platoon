import type { CurrentUser, UserRole } from '@/types/auth';

/**
 * Isolated mock users for each system role during frontend development.
 * TODO: Connect to backend Express API GET /api/v1/auth/me when Auth system is linked.
 */
export const MOCK_USERS: Record<UserRole, CurrentUser> = {
  HOUSE_OWNER: {
    id: 'user-1',
    name: 'Sharmin Akter',
    phone: '01700000007',
    role: 'HOUSE_OWNER',
    areaName: 'Ward 01 - Gulshan',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
  },
  VAN_DRIVER: {
    id: 'user-2',
    name: 'Karim Mia (Pedal Van)',
    phone: '01800000002',
    role: 'VAN_DRIVER',
    areaName: 'Ward 01 - Gulshan',
    assignedAssetName: 'VAN-GUL-01 (Manual Pedal Van)',
  },
  STS_MANAGER: {
    id: 'user-3',
    name: 'Rafiqul Islam',
    phone: '01900000003',
    role: 'STS_MANAGER',
    areaName: 'Gulshan STS #01',
    assignedAssetName: 'STS-GUL-01',
  },
  LANDFILL_MANAGER: {
    id: 'user-4',
    name: 'Tariqul Hasan',
    phone: '01600000004',
    role: 'LANDFILL_MANAGER',
    areaName: 'Aminbazar Central Landfill',
    assignedAssetName: 'LANDFILL-AMINBAZAR',
  },
  AREA_HEAD: {
    id: 'user-5',
    name: 'Zakir Hossain (Ward Inspector)',
    phone: '01500000005',
    role: 'AREA_HEAD',
    areaName: 'Ward 01 Admin Office',
  },
  MAYOR: {
    id: 'user-6',
    name: 'Mayor Annisul Huq',
    phone: '01700000001',
    role: 'MAYOR',
    areaName: 'Dhaka North City Corporation',
    avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
  },
  TRUCK_DRIVER: {
    id: 'user-7',
    name: 'Alamgir Hossain (Heavy Truck Driver)',
    phone: '01800000007',
    role: 'TRUCK_DRIVER',
    areaName: 'Aminbazar Dump Truck Fleet',
    assignedAssetName: 'TRUCK-HD-101 (30 Ton Dump Truck)',
  },
};

// Change this value to switch demo user role across the frontend dashboard
export const ACTIVE_DEMO_ROLE: UserRole = 'HOUSE_OWNER';

/**
 * Get current active user.
 * TODO: Replace with real JWT token/session check calling Express API /api/v1/auth/me
 */
export function getCurrentUser(role: UserRole = ACTIVE_DEMO_ROLE): CurrentUser {
  return MOCK_USERS[role];
}
