import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateComplaintDto } from '@societyos/shared-types';
import { AiService } from '../ai/ai.service';

@Injectable()
export class ComplaintsService {
  constructor(private prisma: PrismaService, private aiService: AiService) {}

  private getEtaByUrgency(urgency: string): Date {
    const now = new Date();
    switch (urgency) {
      case 'critical': return new Date(now.getTime() + 4 * 60 * 60 * 1000);    // 4 hours
      case 'high':     return new Date(now.getTime() + 24 * 60 * 60 * 1000);   // 24 hours
      case 'medium':   return new Date(now.getTime() + 48 * 60 * 60 * 1000);   // 48 hours
      case 'low':      return new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000); // 7 days
      default:         return new Date(now.getTime() + 48 * 60 * 60 * 1000);
    }
  }

  async create(createComplaintDto: CreateComplaintDto, context: { societyId: string; flatId: string; userId: string }) {
    let finalCategory = createComplaintDto.category;
    let finalUrgency = createComplaintDto.urgency || 'low';

    if (finalCategory === 'other' || !finalCategory) {
      const aiResult = await this.aiService.autoCategorizeComplaint(createComplaintDto.description);
      finalCategory = aiResult.category as any;
      finalUrgency = aiResult.urgency;
    }

    // Auto-assign vendor based on category
    const vendor = await this.prisma.vendor.findFirst({
      where: { societyId: context.societyId, category: finalCategory, isActive: true },
    });

    const eta = this.getEtaByUrgency(finalUrgency);
    const ticketNum = `EMH-${new Date().getFullYear()}-${String(Date.now()).slice(-5)}`;

    const complaint = await this.prisma.complaint.create({
      data: {
        societyId: context.societyId,
        flatId: context.flatId,
        raisedBy: context.userId,
        ticketNumber: ticketNum,
        category: finalCategory,
        description: createComplaintDto.description,
        photoUrls: createComplaintDto.photoUrls || [],
        urgency: finalUrgency,
        status: vendor ? 'assigned' : 'submitted',
        assignedToVendorId: vendor?.id || null,
        assignedAt: vendor ? new Date() : null,
        eta,
      },
    });

    // Create status update entry
    await this.prisma.complaintUpdate.create({
      data: {
        complaintId: complaint.id,
        updatedBy: context.userId,
        newStatus: 'submitted',
        note: 'Complaint registered',
      },
    });

    if (vendor) {
      await this.prisma.complaintUpdate.create({
        data: {
          complaintId: complaint.id,
          updatedBy: context.userId,
          oldStatus: 'submitted',
          newStatus: 'assigned',
          note: `Auto-assigned to ${vendor.name}`,
        },
      });
    }

    return { success: true, data: complaint };
  }

  async findAllForResident(context: { societyId: string; flatId: string }) {
    const complaints = await this.prisma.complaint.findMany({
      where: { societyId: context.societyId, flatId: context.flatId },
      include: {
        assignedVendor: { select: { name: true, phoneNumber: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    return { success: true, data: complaints };
  }

  async findOne(id: string) {
    const complaint = await this.prisma.complaint.findUnique({
      where: { id },
      include: {
        assignedVendor: { select: { name: true, phoneNumber: true, avgRating: true } },
        assignedStaff: { select: { name: true, phoneNumber: true } },
        updates: {
          orderBy: { createdAt: 'asc' },
          include: { updater: { select: { name: true } } },
        },
      },
    });

    if (!complaint) {
      throw new NotFoundException('Complaint not found');
    }

    return { success: true, data: complaint };
  }

  async updateStatus(id: string, dto: { status: string; note?: string }, userId: string) {
    const complaint = await this.prisma.complaint.findUnique({ where: { id } });
    if (!complaint) throw new NotFoundException('Complaint not found');

    const updateData: any = { status: dto.status };
    if (dto.status === 'resolved') updateData.resolvedAt = new Date();

    const updated = await this.prisma.complaint.update({
      where: { id },
      data: updateData,
    });

    await this.prisma.complaintUpdate.create({
      data: {
        complaintId: id,
        updatedBy: userId,
        oldStatus: complaint.status,
        newStatus: dto.status,
        note: dto.note,
      },
    });

    return { success: true, data: updated };
  }

  async rateComplaint(id: string, dto: { rating: number; feedback?: string }, userId: string) {
    const updated = await this.prisma.complaint.update({
      where: { id },
      data: {
        residentRating: dto.rating,
        residentFeedback: dto.feedback,
        residentConfirmedAt: new Date(),
        status: 'closed',
      },
    });

    await this.prisma.complaintUpdate.create({
      data: {
        complaintId: id,
        updatedBy: userId,
        oldStatus: 'resolved',
        newStatus: 'closed',
        note: `Rated ${dto.rating}/5. ${dto.feedback || ''}`,
      },
    });

    return { success: true, data: updated };
  }
}
