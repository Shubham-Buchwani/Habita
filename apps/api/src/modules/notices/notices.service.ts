import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class NoticesService {
  constructor(private prisma: PrismaService) {}

  async findAll(context: { societyId: string }) {
    const notices = await this.prisma.notice.findMany({
      where: { societyId: context.societyId },
      orderBy: { createdAt: 'desc' },
    });
    return { success: true, data: notices };
  }
}
