import { ComplaintStatus, UserRole } from '@prisma/client';
import { ApiErrorCode, ServerEventNames } from '@smart-waste/shared';
import prisma from '../../db/prisma.js';
import { AppError } from '../../utils/customError.js';
import { RealtimePublisher } from '../../realtime/realtime-publisher.js';
import { NotificationService } from '../../services/notification.service.js';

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

    const complaint = await prisma.$transaction(async (tx) => {
      const created = await tx.complaint.create({
        data: {
          userId,
          title: `Issue: ${input.category.replace(/_/g, ' ')}`,
          category: input.category,
          description: input.description,
          areaId: user?.areaId || null,
          status: ComplaintStatus.SUBMITTED,
        },
      });

      await tx.complaintHistory.create({
        data: {
          complaintId: created.id,
          status: ComplaintStatus.SUBMITTED,
          comment: 'Complaint submitted by citizen',
          updatedById: userId,
        },
      });

      await tx.auditLog.create({
        data: {
          userId,
          action: 'CREATE_COMPLAINT',
          entity: 'Complaint',
          entityId: created.id,
        },
      });

      return created;
    });

    const payload = {
      complaintId: complaint.id,
      title: complaint.title,
      category: complaint.category,
      status: complaint.status,
      userId: complaint.userId,
      areaId: complaint.areaId,
      updatedAt: complaint.updatedAt.toISOString(),
    };

    RealtimePublisher.publishToUser(userId, ServerEventNames.COMPLAINT_CREATED, 'Complaint', complaint.id, payload, userId);
    if (complaint.areaId) {
      RealtimePublisher.publishToArea(complaint.areaId, ServerEventNames.COMPLAINT_CREATED, 'Complaint', complaint.id, payload, userId);
    }
    RealtimePublisher.publishToRole('AREA_HEAD', ServerEventNames.COMPLAINT_CREATED, 'Complaint', complaint.id, payload, userId);
    RealtimePublisher.publishToRole('MAYOR', ServerEventNames.COMPLAINT_CREATED, 'Complaint', complaint.id, payload, userId);

    return complaint;
  }

  public async assignComplaint(
    assignerId: string,
    complaintId: string,
    assignedToId: string
  ) {
    const complaint = await prisma.complaint.findUnique({ where: { id: complaintId } });

    if (!complaint) {
      throw AppError.notFound('Complaint not found', ApiErrorCode.RESOURCE_NOT_FOUND);
    }

    const assignedUser = await prisma.user.findUnique({ where: { id: assignedToId } });
    if (!assignedUser) {
      throw AppError.notFound('Assigned user not found', ApiErrorCode.RESOURCE_NOT_FOUND);
    }

    const updated = await prisma.$transaction(async (tx) => {
      const res = await tx.complaint.update({
        where: { id: complaintId },
        data: {
          assignedToId,
          status: ComplaintStatus.ASSIGNED,
        },
      });

      await tx.complaintHistory.create({
        data: {
          complaintId,
          status: ComplaintStatus.ASSIGNED,
          comment: `Assigned to ${assignedUser.name} (${assignedUser.role})`,
          updatedById: assignerId,
        },
      });

      return res;
    });

    return updated;
  }

  public async updateComplaintStatus(
    updaterId: string,
    complaintId: string,
    input: { status: ComplaintStatus; comment: string },
  ) {
    const complaint = await prisma.complaint.findUnique({ where: { id: complaintId } });

    if (!complaint) {
      throw AppError.notFound('Complaint not found', ApiErrorCode.RESOURCE_NOT_FOUND);
    }

    // Invalid transition check: cannot resolve without comment or reopen without prior resolution
    if (complaint.status === ComplaintStatus.RESOLVED && input.status === ComplaintStatus.SUBMITTED) {
      throw AppError.badRequest(
        'Invalid status transition: RESOLVED complaints must be REOPENED before returning to SUBMITTED',
        ApiErrorCode.INVALID_STATUS_TRANSITION
      );
    }

    const updated = await prisma.$transaction(async (tx) => {
      const res = await tx.complaint.update({
        where: { id: complaintId },
        data: {
          status: input.status,
          ...(input.status === ComplaintStatus.RESOLVED ? { resolvedAt: new Date() } : {}),
          ...(input.status === ComplaintStatus.REOPENED ? { reopenedAt: new Date() } : {}),
        },
      });

      await tx.complaintHistory.create({
        data: {
          complaintId,
          status: input.status,
          comment: input.comment,
          updatedById: updaterId,
        },
      });

      await NotificationService.createNotification({
        userId: complaint.userId,
        type: 'COMPLAINT_UPDATED',
        title: 'Complaint Status Updated',
        message: `Your complaint "${complaint.title}" is now ${input.status}. Comment: ${input.comment}`,
        data: { complaintId, status: input.status, comment: input.comment },
        relatedEntityType: 'Complaint',
        relatedEntityId: complaintId,
      });

      return res;
    });

    const payload = {
      complaintId: updated.id,
      title: updated.title,
      category: updated.category,
      status: updated.status,
      userId: updated.userId,
      areaId: updated.areaId,
      comment: input.comment,
      updatedAt: updated.updatedAt.toISOString(),
    };

    RealtimePublisher.publishToUser(updated.userId, ServerEventNames.COMPLAINT_UPDATED, 'Complaint', updated.id, payload, updaterId);
    if (updated.areaId) {
      RealtimePublisher.publishToArea(updated.areaId, ServerEventNames.COMPLAINT_UPDATED, 'Complaint', updated.id, payload, updaterId);
    }
    RealtimePublisher.publishToRole('AREA_HEAD', ServerEventNames.COMPLAINT_UPDATED, 'Complaint', updated.id, payload, updaterId);

    return updated;
  }
}

export const complaintsService = new ComplaintsService();
