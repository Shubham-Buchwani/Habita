import { Controller, Get, Post, Patch, Body, Param, Req, UseGuards } from '@nestjs/common';
import { ComplaintsService } from './complaints.service';
import type { CreateComplaintDto, AuthTokenPayload } from '@societyos/shared-types';
import { PrismaService } from '../../prisma/prisma.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { TenantScopeGuard } from '../auth/tenant-scope.guard';

@Controller('complaints')
@UseGuards(JwtAuthGuard, TenantScopeGuard)
export class ComplaintsController {
  constructor(
    private readonly complaintsService: ComplaintsService,
    private readonly prisma: PrismaService
  ) {}

  private async getUserContext(userId: string, societyId?: string) {
    const flatRes = await this.prisma.flatResident.findFirst({ where: { userId } });
    return {
      userId,
      societyId: societyId || flatRes?.societyId || '',
      flatId: flatRes?.flatId || '',
    };
  }

  @Post()
  async create(@Body() createComplaintDto: CreateComplaintDto, @Req() req: any) {
    const user = req.user as AuthTokenPayload;
    const ctx = await this.getUserContext(user.userId, user.societyId);
    return this.complaintsService.create(createComplaintDto, ctx);
  }

  @Get()
  async findAll(@Req() req: any) {
    const user = req.user as AuthTokenPayload;
    const ctx = await this.getUserContext(user.userId, user.societyId);
    return this.complaintsService.findAllForResident(ctx);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.complaintsService.findOne(id);
  }

  @Patch(':id/status')
  async updateStatus(@Param('id') id: string, @Req() req: any, @Body() dto: { status: string; note?: string }) {
    return this.complaintsService.updateStatus(id, dto, req.user.userId);
  }

  @Post(':id/rate')
  async rateComplaint(@Param('id') id: string, @Req() req: any, @Body() dto: { rating: number; feedback?: string }) {
    return this.complaintsService.rateComplaint(id, dto, req.user.userId);
  }
}
