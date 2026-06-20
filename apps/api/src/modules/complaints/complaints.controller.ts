import { Controller, Get, Post, Body, Param, Req, UseGuards } from '@nestjs/common';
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

  @Post()
  async create(@Body() createComplaintDto: CreateComplaintDto, @Req() req: any) {
    const user = req.user as AuthTokenPayload;
    const flatRes = await this.prisma.flatResident.findFirst({ where: { userId: user.userId } });
    
    const userContext = {
      userId: user.userId,
      societyId: user.societyId || flatRes?.societyId || '',
      flatId: flatRes?.flatId || '',
    };
    return this.complaintsService.create(createComplaintDto, userContext);
  }

  @Get()
  async findAll(@Req() req: any) {
    const user = req.user as AuthTokenPayload;
    const flatRes = await this.prisma.flatResident.findFirst({ where: { userId: user.userId } });

    const userContext = {
      userId: user.userId,
      societyId: user.societyId || flatRes?.societyId || '',
      flatId: flatRes?.flatId || '',
    };
    return this.complaintsService.findAllForResident(userContext);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.complaintsService.findOne(id);
  }
}
