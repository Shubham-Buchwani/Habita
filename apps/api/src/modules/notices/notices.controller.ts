import { Controller, Get, Post, Param, Req, UseGuards } from '@nestjs/common';
import { NoticesService } from './notices.service';
import { PrismaService } from '../../prisma/prisma.service';
import { AuthTokenPayload } from '@societyos/shared-types';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { TenantScopeGuard } from '../auth/tenant-scope.guard';

@Controller('notices')
@UseGuards(JwtAuthGuard, TenantScopeGuard)
export class NoticesController {
  constructor(
    private readonly noticesService: NoticesService,
    private readonly prisma: PrismaService
  ) {}

  @Get()
  async findAll(@Req() req: any) {
    const user = req.user as AuthTokenPayload;
    const flatRes = await this.prisma.flatResident.findFirst({ where: { userId: user.userId } });
    const ctx = {
      userId: user.userId,
      societyId: user.societyId || flatRes?.societyId || '',
    };
    return this.noticesService.findAll(ctx);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.noticesService.findOne(id);
  }

  @Post(':id/acknowledge')
  async acknowledge(@Param('id') id: string, @Req() req: any) {
    return this.noticesService.acknowledge(id, req.user.userId);
  }
}
