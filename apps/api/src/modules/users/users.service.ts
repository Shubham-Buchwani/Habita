import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        flatResidencies: {
          include: { flat: { include: { block: true } }, society: true }
        },
        committeeRoles: true,
      }
    });

    if (!user) throw new NotFoundException('User not found');

    const mappedFlats = user.flatResidencies.map((r: any) => ({
      flatId: r.flatId,
      societyId: r.societyId,
      societyName: r.society?.name || 'Society',
      flatNumber: r.flat?.flatNumber,
      blockName: r.flat?.block?.name,
      role: r.relationshipType,
      status: r.status,
    }));

    return { 
      success: true, 
      data: {
        ...user,
        flats: mappedFlats
      } 
    };
  }

  async updateProfile(userId: string, data: { name?: string; languagePreference?: string }) {
    const updated = await this.prisma.user.update({
      where: { id: userId },
      data,
    });
    return { success: true, data: updated };
  }

  async updatePushToken(userId: string, token: string) {
    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: { fcmToken: token },
    });
    return { success: true };
  }
}
