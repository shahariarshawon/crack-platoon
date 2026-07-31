import type { ComplaintDto, CreateComplaintInput, UpdateComplaintStatusInput } from '@smart-waste/shared';

import { api } from '@/lib/api/api-client';
import { ENDPOINTS } from '@/lib/api/endpoints';

export const complaintService = {
  getComplaints: (): Promise<ComplaintDto[]> => {
    return api.get<ComplaintDto[]>(ENDPOINTS.complaints.base);
  },

  createComplaint: (input: CreateComplaintInput): Promise<ComplaintDto> => {
    return api.post<ComplaintDto>(ENDPOINTS.complaints.base, input);
  },

  updateStatus: (id: string, input: UpdateComplaintStatusInput): Promise<ComplaintDto> => {
    return api.patch<ComplaintDto>(ENDPOINTS.complaints.updateStatus(id), input);
  },
};
