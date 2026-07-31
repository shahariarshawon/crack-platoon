import { ComplaintStatus, UserRole } from '@prisma/client';

import prisma from '../../db/prisma.js';
import { AppError } from '../../utils/customError.js';

export class ComplaintsService {
  public async getComplaints(userId: string, role: UserRole) {
    if (role === UserRole.HOUSE_OWNER) {
      return prisma.complaint.findMany({
        where: { userId },
        include: { area: true, history: { include: { updatedBy: true } } },
        orderBy: { createdAt: 'desc' },
      });
    }

    if (role === UserRole.AREA_HEAD) {
      const user = await prisma.user.findUnique({ where: { id: userId } });
      return prisma.complaint.findMany({
        where: user?.areaId ? { areaId: user.areaId } : {},
        include: { user: true, area: true, history: true },
        orderBy: { createdAt: 'desc' },
      });
    }

    return prisma.complaint.findMany({
      include: { user: true, area: true, history: true },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }

  public async createComplaint(
    userId: string,
    input: { category: string; description: string; pickupId?: string; imageUrl?: string },
  ) {
    const user = await prisma.user.findUnique({ where: { id: userId } });

    return prisma.$transaction(async (tx) => {
      const complaint = await tx.complaint.create({
        data: {
          userId,
          title: `Issue: ${input.category.replace(/_/g, ' ')}`,
          category: input.category,
          description: input.description,
          areaId: user?.areaId || null,
          status: ComplaintStatus.PENDING,
        },
      });

      await tx.complaintHistory.create({
        data: {
          complaintId: complaint.id,
          status: ComplaintStatus.PENDING,
          comment: 'Complaint submitted by citizen',
          updatedById: userId,
        },
      });

      await tx.auditLog.create({
        data: {
          userId,
          action: 'CREATE_COMPLAINT',
          entity: 'Complaint',
          entityId: complaint.id,
        },
      });

      return complaint;
    });
  }

  public async updateComplaintStatus(
    updaterId: string,
    complaintId: string,
    input: { status: ComplaintStatus; comment: string },
  ) {
    const complaint = await prisma.complaint.findUnique({ where: { id: complaintId } });

    if (!complaint) {
      throw AppError.notFound('Complaint not found');
    }

    return prisma.$transaction(async (tx) => {
      const updated = await tx.complaint.update({
        where: { id: complaintId },
        data: { status: input.status },
      });

      await tx.complaintHistory.create({
        data: {
          complaintId,
          status: input.status,
          comment: input.comment,
          updatedById: updaterId,
        },
      });

      await tx.notification.create({
        data: {
          userId: complaint.userId,
          title: 'Complaint Status Updated',
          message: `Your complaint "${complaint.title}" is now ${input.status}. Comment: ${input.comment}`,
        },
      });

      return updated;
    });
  }
}

export const complaintsService = new ComplaintsService();
