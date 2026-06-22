import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { SystemAdminGuard } from '../auth/guards/system-admin.guard';
import { SystemAdminService } from './system-admin.service';

@Controller('system-admin')
@UseGuards(JwtAuthGuard, SystemAdminGuard)
export class SystemAdminController {
  constructor(private readonly adminService: SystemAdminService) {}

  @Get('societies')
  getAllSocieties() {
    return this.adminService.getAllSocieties();
  }

  @Post('societies')
  createSociety(@Body() body: { name: string; city: string; totalFlats: number; subscriptionPlan: string }) {
    return this.adminService.createSociety(body);
  }

  @Get('societies/:id')
  getSocietyDetails(@Param('id') id: string) {
    return this.adminService.getSocietyDetails(id);
  }

  @Post('societies/:id/admins')
  addSocietyAdmin(
    @Param('id') id: string,
    @Body() body: { phoneNumber: string; roleTitle: string }
  ) {
    return this.adminService.addSocietyAdmin(id, body.phoneNumber, body.roleTitle);
  }
}
