import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class SystemAdminService {
  constructor(private prisma: PrismaService) {}

  async getAllSocieties() {
    const societies = await this.prisma.society.findMany({
      include: {
        _count: {
          select: { flats: true, users: true, complaints: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return {
      success: true,
      data: societies.map(s => ({
        id: s.id,
        name: s.name,
        city: s.city,
        subscriptionPlan: s.subscriptionPlan,
        createdAt: s.createdAt,
        stats: {
          flats: s._count.flats,
          residents: s._count.users,
          complaints: s._count.complaints,
        }
      }))
    };
  }

  async getSocietyDetails(id: string) {
    const society = await this.prisma.society.findUnique({
      where: { id },
      include: {
        committeeMembers: {
          include: { user: true }
        },
        _count: {
          select: { flats: true, users: true }
        }
      }
    });

    if (!society) throw new NotFoundException('Society not found');

    return {
      success: true,
      data: {
        ...society,
        admins: society.committeeMembers.map(cm => ({
          id: cm.user.id,
          name: cm.user.name,
          phoneNumber: cm.user.phoneNumber,
          roleTitle: cm.roleTitle,
          termStart: cm.termStart,
        }))
      }
    };
  }

  async createSociety(dto: { name: string; city: string; totalFlats: number; subscriptionPlan: string }) {
    const society = await this.prisma.society.create({
      data: {
        name: dto.name,
        city: dto.city,
        totalFlats: dto.totalFlats,
        subscriptionPlan: dto.subscriptionPlan || 'free',
        billingConfig: {
          create: {
            billingModel: 'flat_rate',
            rateTable: {},
            dueDay: 5,
            autoReminderDays: [3, 0],
          }
        }
      }
    });

    return { success: true, data: society };
  }

  async addSocietyAdmin(societyId: string, phoneNumber: string, roleTitle: string) {
    let user = await this.prisma.user.findUnique({ where: { phoneNumber } });

    if (!user) {
      user = await this.prisma.user.create({
        data: { phoneNumber }
      });
    }

    const existingAdmin = await this.prisma.committeeMember.findUnique({
      where: {
        societyId_userId: { societyId, userId: user.id }
      }
    });

    if (existingAdmin) {
      throw new BadRequestException('User is already an admin for this society');
    }

    const cm = await this.prisma.committeeMember.create({
      data: {
        societyId,
        userId: user.id,
        roleTitle: roleTitle || 'Admin',
        permissions: { can_manage_all: true },
        termStart: new Date(),
      },
      include: { user: true }
    });

    return { success: true, data: cm };
  }
}
