import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class CommunityService {
  constructor(private prisma: PrismaService) {}

  async getFeed(societyId: string) {
    // Fetch notices
    const notices = await this.prisma.notice.findMany({
      where: { societyId },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });

    // Fetch community posts
    const posts = await this.prisma.communityPost.findMany({
      where: { societyId },
      include: {
        author: {
          select: { name: true, profilePhotoUrl: true }
        },
        _count: {
          select: { comments: true }
        }
      },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    // Merge and sort
    const feed = [
      ...notices.map(n => ({ ...n, type: 'notice' })),
      ...posts.map(p => ({ ...p, type: 'post' })),
    ].sort((a: any, b: any) => b.createdAt.getTime() - a.createdAt.getTime());

    return {
      success: true,
      data: feed,
    };
  }

  async createPost(data: { societyId: string, authorId: string, content: string, imageUrls?: string[], category?: string }) {
    const post = await this.prisma.communityPost.create({
      data: {
        societyId: data.societyId,
        authorId: data.authorId,
        content: data.content,
        imageUrls: data.imageUrls || [],
        category: data.category || 'general',
      },
      include: {
        author: { select: { name: true, profilePhotoUrl: true } }
      }
    });

    return {
      success: true,
      data: { ...post, type: 'post' },
      message: 'Post created successfully',
    };
  }
}
