import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateComplaintDto } from '@societyos/shared-types';
import { AiService } from '../ai/ai.service';

@Injectable()
export class ComplaintsService {
  constructor(private prisma: PrismaService, private aiService: AiService) {}

  async create(createComplaintDto: CreateComplaintDto, context: { societyId: string; flatId: string; userId: string }) {
    let finalCategory = createComplaintDto.category;
    let finalUrgency = createComplaintDto.urgency || 'low';

    if (finalCategory === 'other' || !finalCategory) {
      const aiResult = await this.aiService.autoCategorizeComplaint(createComplaintDto.description);
      finalCategory = aiResult.category as any;
      finalUrgency = aiResult.urgency;
    }

    const complaint = await this.prisma.complaint.create({
      data: {
        societyId: context.societyId,
        flatId: context.flatId,
        raisedBy: context.userId,
        ticketNumber: `SOC-${Date.now()}`,
        category: finalCategory,
        description: createComplaintDto.description,
        photoUrls: createComplaintDto.photoUrls || [],
        urgency: finalUrgency,
      },
    });
    return { success: true, data: complaint };
  }

  async findAllForResident(context: { societyId: string; flatId: string }) {
    const complaints = await this.prisma.complaint.findMany({
      where: { societyId: context.societyId, flatId: context.flatId },
      orderBy: { createdAt: 'desc' },
    });
    return { success: true, data: complaints };
  }

  async findOne(id: string) {
    const complaint = await this.prisma.complaint.findUnique({
      where: { id },
    });

    if (!complaint) {
      throw new NotFoundException('Complaint not found');
    }

    return {
      success: true,
      data: {
        ...complaint,
        updates: [
          { status: 'submitted', note: null, createdAt: complaint.createdAt },
        ]
      }
    };
  }
}
