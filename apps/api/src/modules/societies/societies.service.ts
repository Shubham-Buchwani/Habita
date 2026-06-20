import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { LinkFlatDto } from '@societyos/shared-types';

@Injectable()
export class SocietiesService {
  constructor(private readonly prisma: PrismaService) {}

  async searchSocieties(query: string) {
    return this.prisma.society.findMany({
      where: {
        OR: [
          { name: { contains: query, mode: 'insensitive' } },
          { city: { contains: query, mode: 'insensitive' } },
        ]
      },
      select: {
        id: true,
        name: true,
        city: true,
        logoUrl: true,
      },
      take: 20,
    });
  }

  async getBlocksAndFlats(societyId: string) {
    const blocks = await this.prisma.block.findMany({
      where: { societyId },
      include: {
        flats: {
          select: {
            id: true,
            flatNumber: true,
            flatType: true,
          },
          orderBy: { flatNumber: 'asc' }
        }
      },
      orderBy: { name: 'asc' }
    });

    if (!blocks || blocks.length === 0) {
      throw new NotFoundException('No blocks found for this society');
    }

    return blocks;
  }

  async linkUserToFlat(userId: string, dto: LinkFlatDto) {
    const { societyId, flatId, relationshipType } = dto;

    // Check if flat exists
    const flat = await this.prisma.flat.findUnique({
      where: { id: flatId }
    });

    if (!flat || flat.societyId !== societyId) {
      throw new NotFoundException('Flat not found in the specified society');
    }

    // Create residency record pending approval
    return this.prisma.flatResident.create({
      data: {
        userId,
        flatId,
        societyId,
        relationshipType,
        status: 'pending',
      }
    });
  }
}
