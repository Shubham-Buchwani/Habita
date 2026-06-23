import { Controller, Get, Post, Patch, Delete, Param, Body, Req, Query, UseGuards } from '@nestjs/common';
import { StaffService } from './staff.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { TenantScopeGuard } from '../auth/tenant-scope.guard';
import { PrismaService } from '../../prisma/prisma.service';

@Controller('staff')
@UseGuards(JwtAuthGuard, TenantScopeGuard)
export class StaffController {
  constructor(
    private readonly staffService: StaffService,
    private readonly prisma: PrismaService,
  ) {}

  private async getSocietyId(userId: string, headerSocietyId?: string) {
    if (headerSocietyId) return headerSocietyId;
    const flatRes = await this.prisma.flatResident.findFirst({ where: { userId } });
    return flatRes?.societyId || '';
  }

  @Get()
  async listStaff(@Req() req: any) {
    const societyId = await this.getSocietyId(req.user.userId, req.headers['x-society-id'] || req.user.societyId);
    return this.staffService.listStaff(societyId);
  }

  @Get(':id')
  async getStaffDetail(@Param('id') id: string) {
    return this.staffService.getStaffDetail(id);
  }

  @Post()
  async createStaff(@Req() req: any, @Body() dto: any) {
    const societyId = await this.getSocietyId(req.user.userId, req.headers['x-society-id'] || req.user.societyId);
    return this.staffService.createStaff(societyId, dto);
  }

  @Patch(':id')
  async updateStaff(@Param('id') id: string, @Req() req: any, @Body() dto: any) {
    const societyId = await this.getSocietyId(req.user.userId, req.headers['x-society-id'] || req.user.societyId);
    return this.staffService.updateStaff(id, societyId, dto);
  }

  @Delete(':id')
  async deleteStaff(@Param('id') id: string, @Req() req: any) {
    const societyId = await this.getSocietyId(req.user.userId, req.headers['x-society-id'] || req.user.societyId);
    return this.staffService.deleteStaff(id, societyId);
  }

  @Post(':id/attendance')
  async markAttendance(@Param('id') id: string, @Req() req: any, @Body() dto: any) {
    const societyId = await this.getSocietyId(req.user.userId, req.headers['x-society-id'] || req.user.societyId);
    return this.staffService.markAttendance(id, societyId, {
      ...dto,
      markedBy: req.user.userId,
    });
  }

  @Get(':id/attendance')
  async getMonthlyAttendance(
    @Param('id') id: string,
    @Query('year') year: string,
    @Query('month') month: string,
  ) {
    const y = parseInt(year) || new Date().getFullYear();
    const m = parseInt(month) || new Date().getMonth() + 1;
    return this.staffService.getMonthlyAttendance(id, y, m);
  }
}
