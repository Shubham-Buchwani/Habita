import { Controller, Get, Post, Delete, Param, Body, Req, UseGuards } from '@nestjs/common';
import { GalleryService } from './gallery.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { TenantScopeGuard } from '../auth/tenant-scope.guard';
import { AuthTokenPayload } from '@societyos/shared-types';

@Controller('gallery')
@UseGuards(JwtAuthGuard, TenantScopeGuard)
export class GalleryController {
  constructor(private readonly galleryService: GalleryService) {}

  @Get()
  async getAlbums(@Req() req: any) {
    const user = req.user as AuthTokenPayload;
    if (!user.societyId) return { success: false, message: 'No society context' };
    const data = await this.galleryService.getAlbums(user.societyId);
    return { success: true, data };
  }

  @Get(':id')
  async getAlbum(@Req() req: any, @Param('id') id: string) {
    const user = req.user as AuthTokenPayload;
    if (!user.societyId) return { success: false, message: 'No society context' };
    const data = await this.galleryService.getAlbum(user.societyId, id);
    return { success: true, data };
  }

  @Post()
  async createAlbum(@Req() req: any, @Body() body: { title: string; coverUrl?: string }) {
    const user = req.user as AuthTokenPayload;
    if (!user.societyId) return { success: false, message: 'No society context' };
    const data = await this.galleryService.createAlbum(user.societyId, body.title, body.coverUrl);
    return { success: true, data };
  }

  @Post(':id/photos')
  async uploadPhoto(@Req() req: any, @Param('id') id: string, @Body() body: { url: string; caption?: string }) {
    const user = req.user as AuthTokenPayload;
    if (!user.societyId) return { success: false, message: 'No society context' };
    const data = await this.galleryService.uploadPhoto(user.societyId, id, user.userId, body.url, body.caption);
    return { success: true, data };
  }

  @Delete('photos/:photoId')
  async deletePhoto(@Req() req: any, @Param('photoId') photoId: string) {
    const user = req.user as AuthTokenPayload;
    if (!user.societyId) return { success: false, message: 'No society context' };
    return this.galleryService.deletePhoto(user.societyId, photoId);
  }
}
