import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class GalleryService {
  constructor(private prisma: PrismaService) {}

  async getAlbums(societyId: string) {
    return this.prisma.galleryAlbum.findMany({
      where: { societyId },
      include: {
        photos: {
          take: 5,
          orderBy: { createdAt: 'desc' }
        },
        _count: { select: { photos: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  async getAlbum(societyId: string, albumId: string) {
    const album = await this.prisma.galleryAlbum.findUnique({
      where: { id: albumId, societyId },
      include: {
        photos: {
          include: { uploader: { select: { name: true } } },
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    if (!album) throw new BadRequestException('Album not found');
    return album;
  }

  async createAlbum(societyId: string, title: string, coverUrl?: string) {
    return this.prisma.galleryAlbum.create({
      data: {
        societyId,
        title,
        coverUrl
      }
    });
  }

  async uploadPhoto(societyId: string, albumId: string, userId: string, url: string, caption?: string) {
    const album = await this.prisma.galleryAlbum.findUnique({ where: { id: albumId, societyId } });
    if (!album) throw new BadRequestException('Album not found');

    const photo = await this.prisma.galleryPhoto.create({
      data: {
        albumId,
        uploadedBy: userId,
        url,
        caption
      }
    });

    // Update album cover if it's the first photo
    if (!album.coverUrl) {
      await this.prisma.galleryAlbum.update({
        where: { id: albumId },
        data: { coverUrl: url }
      });
    }

    return photo;
  }

  async deletePhoto(societyId: string, photoId: string) {
    const photo = await this.prisma.galleryPhoto.findUnique({
      where: { id: photoId },
      include: { album: true }
    });

    if (!photo || photo.album.societyId !== societyId) {
      throw new BadRequestException('Photo not found');
    }

    await this.prisma.galleryPhoto.delete({ where: { id: photoId } });
    return { success: true };
  }
}
