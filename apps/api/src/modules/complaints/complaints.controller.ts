import type { Request, Response } from 'express';

import { sendSuccess } from '../../utils/apiResponse.js';
import { catchAsync } from '../../utils/catchAsync.js';
import { complaintsService } from './complaints.service.js';

export const getComplaints = catchAsync(async (req: Request, res: Response) => {
  const result = await complaintsService.getComplaints(req.user!.id, req.user!.role);
  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Complaints fetched successfully',
    data: result,
  });
});

export const createComplaint = catchAsync(async (req: Request, res: Response) => {
  const result = await complaintsService.createComplaint(req.user!.id, req.body);
  return sendSuccess({
    res,
    statusCode: 201,
    message: 'Complaint submitted successfully',
    data: result,
  });
});

export const assignComplaint = catchAsync(async (req: Request, res: Response) => {
  const id = req.params.id as string;
  const { assignedToId } = req.body;
  const result = await complaintsService.assignComplaint(req.user!.id, id, assignedToId);
  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Complaint assigned successfully',
    data: result,
  });
});

export const updateComplaintStatus = catchAsync(async (req: Request, res: Response) => {
  const id = req.params.id as string;
  const result = await complaintsService.updateComplaintStatus(req.user!.id, id, req.body);
  return sendSuccess({
    res,
    statusCode: 200,
    message: 'Complaint status updated successfully',
    data: result,
  });
});
