export type UserRole =
  | 'HOUSE_OWNER'
  | 'VAN_DRIVER'
  | 'STS_MANAGER'
  | 'LANDFILL_MANAGER'
  | 'AREA_HEAD'
  | 'MAYOR'
  | 'TRUCK_DRIVER';

export interface CurrentUser {
  id: string;
  name: string;
  phone: string;
  role: UserRole;
  avatarUrl?: string;
  areaName?: string;
  assignedAssetName?: string;
}
