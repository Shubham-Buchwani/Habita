import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class NoticesService {
  constructor(private prisma: PrismaService) {}

  async findAll(context: { societyId: string }) {
    const notices = await this.prisma.notice.findMany({
      where: { societyId: context.societyId },
      include: {
        creator: { select: { name: true } },
        _count: { select: { deliveryLogs: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    return { success: true, data: notices };
  }

  async findOne(id: string) {
    const notice = await this.prisma.notice.findUnique({
      where: { id },
      include: {
        creator: { select: { name: true } },
        deliveryLogs: {
          select: { userId: true, status: true, ackAt: true },
        },
      },
    });
    if (!notice) throw new NotFoundException('Notice not found');
    return { success: true, data: notice };
  }

  async acknowledge(noticeId: string, userId: string) {
    const existing = await this.prisma.noticeDeliveryLog.findFirst({
      where: { noticeId, userId, channel: 'app' },
    });

    if (existing) {
      const updated = await this.prisma.noticeDeliveryLog.update({
        where: { id: existing.id },
        data: { status: 'read', ackAt: new Date() },
      });
      return { success: true, data: updated };
    }

    const log = await this.prisma.noticeDeliveryLog.create({
      data: {
        noticeId,
        userId,
        channel: 'app',
        status: 'read',
        ackAt: new Date(),
      },
    });
    return { success: true, data: log };
  }
}
