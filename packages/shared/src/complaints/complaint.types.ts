import type { ComplaintCategory } from './complaint.schema.js';

export type ComplaintStatus = 'PENDING' | 'IN_PROGRESS' | 'RESOLVED' | 'REJECTED';

export interface ComplaintDto {
  id: string;
  userId: string;
  userName: string;
  category: ComplaintCategory;
  description: string;
  status: ComplaintStatus;
  areaId?: string | null;
  areaName?: string | null;
  assignedAuthority?: string | null;
  createdAt: string;
  updatedAt: string;
}
