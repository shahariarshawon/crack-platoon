import type { ComplaintCategory } from './complaint.schema.js';

export interface ComplaintDto {
  id: string;
  category: ComplaintCategory;
  description: string;
  status: string;
  createdAt: string;
}
