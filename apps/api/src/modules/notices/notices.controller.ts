import { Controller, Get, Req, UseGuards } from '@nestjs/common';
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
      flatId: flatRes?.flatId || '',
    };
    return this.noticesService.findAll(ctx);
  }
}
