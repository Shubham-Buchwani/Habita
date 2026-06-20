import { Controller, Get, Post, Body, Req, UseGuards, Query } from '@nestjs/common';
import { CommunityService } from './community.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { TenantScopeGuard } from '../auth/tenant-scope.guard';

@Controller('community')
@UseGuards(JwtAuthGuard, TenantScopeGuard)
export class CommunityController {
  constructor(private readonly communityService: CommunityService) {}

  @Get('feed')
  async getFeed(@Req() req: any) {
    // req.user comes from JWT
    // societyId is either from user payload or x-society-id header if we injected it in guard
    const societyId = req.headers['x-society-id'] || req.user.societyId;
    return this.communityService.getFeed(societyId);
  }

  @Post('posts')
  async createPost(@Req() req: any, @Body() createPostDto: any) {
    const societyId = req.headers['x-society-id'] || req.user.societyId;
    return this.communityService.createPost({
      societyId,
      authorId: req.user.sub,
      ...createPostDto,
    });
  }
}
