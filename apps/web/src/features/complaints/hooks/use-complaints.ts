'use client';

import type { CreateComplaintInput, UpdateComplaintStatusInput } from '@smart-waste/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { queryKeys } from '@/lib/query/query-keys';
import { complaintService } from '../services/complaint.service';

export function useComplaints() {
  return useQuery({
    queryKey: queryKeys.complaints.all,
    queryFn: complaintService.getComplaints,
  });
}

export function useCreateComplaint() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateComplaintInput) => complaintService.createComplaint(input),
    onSuccess: () => {
      toast.success('Complaint submitted successfully!');
      queryClient.invalidateQueries({ queryKey: queryKeys.complaints.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.houseOwner });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.areaHead });
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to submit complaint');
    },
  });
}

export function useUpdateComplaintStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateComplaintStatusInput }) =>
      complaintService.updateStatus(id, input),
    onSuccess: () => {
      toast.success('Complaint status updated successfully!');
      queryClient.invalidateQueries({ queryKey: queryKeys.complaints.all });
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to update complaint status');
    },
  });
}
