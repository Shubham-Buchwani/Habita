import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class VisitorsService {
  constructor(private readonly prisma: PrismaService) {}

  private generateEntryCode(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  async createPass(userId: string, dto: {
    visitorName: string;
    visitorPhone?: string;
    purpose: string;
    validFrom: string;
    validUntil: string;
    isRecurring?: boolean;
    recurringSchedule?: any;
  }) {
    const flatRes = await this.prisma.flatResident.findFirst({
      where: { userId, status: 'approved' },
    });
    if (!flatRes) throw new BadRequestException('You are not linked to any flat');

    const pass = await this.prisma.visitorPass.create({
      data: {
        societyId: flatRes.societyId,
        flatId: flatRes.flatId,
        approvedBy: userId,
        visitorName: dto.visitorName,
        visitorPhone: dto.visitorPhone,
        purpose: dto.purpose,
        entryCode: this.generateEntryCode(),
        validFrom: new Date(dto.validFrom),
        validUntil: new Date(dto.validUntil),
        isRecurring: dto.isRecurring || false,
        recurringSchedule: dto.recurringSchedule || undefined,
      },
    });

    return { success: true, data: pass };
  }

  async getMyPasses(userId: string) {
    const flatRes = await this.prisma.flatResident.findFirst({
      where: { userId, status: 'approved' },
    });
    if (!flatRes) return { success: true, data: [] };

    const passes = await this.prisma.visitorPass.findMany({
      where: { flatId: flatRes.flatId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    return { success: true, data: passes };
  }

  async getActivePasses(userId: string) {
    const flatRes = await this.prisma.flatResident.findFirst({
      where: { userId, status: 'approved' },
    });
    if (!flatRes) return { success: true, data: [] };

    const now = new Date();
    const passes = await this.prisma.visitorPass.findMany({
      where: {
        flatId: flatRes.flatId,
        status: 'active',
        validUntil: { gte: now },
      },
      orderBy: { validFrom: 'asc' },
    });

    return { success: true, data: passes };
  }

  async cancelPass(passId: string, userId: string) {
    const pass = await this.prisma.visitorPass.findUnique({ where: { id: passId } });
    if (!pass) throw new NotFoundException('Pass not found');

    const updated = await this.prisma.visitorPass.update({
      where: { id: passId },
      data: { status: 'cancelled' },
    });

    return { success: true, data: updated };
  }

  async markEntry(passId: string) {
    const updated = await this.prisma.visitorPass.update({
      where: { id: passId },
      data: { entryAt: new Date(), status: 'used' },
    });
    return { success: true, data: updated };
  }

  async markExit(passId: string) {
    const updated = await this.prisma.visitorPass.update({
      where: { id: passId },
      data: { exitAt: new Date() },
    });
    return { success: true, data: updated };
  }
}
