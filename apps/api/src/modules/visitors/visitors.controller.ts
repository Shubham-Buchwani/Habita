import { Controller, Get, Post, Patch, Body, Param, Req, UseGuards } from '@nestjs/common';
import { VisitorsService } from './visitors.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { TenantScopeGuard } from '../auth/tenant-scope.guard';

@Controller('visitors')
@UseGuards(JwtAuthGuard, TenantScopeGuard)
export class VisitorsController {
  constructor(private readonly visitorsService: VisitorsService) {}

  @Post('passes')
  async createPass(@Req() req: any, @Body() dto: any) {
    return this.visitorsService.createPass(req.user.userId, dto);
  }

  @Get('passes')
  async getMyPasses(@Req() req: any) {
    return this.visitorsService.getMyPasses(req.user.userId);
  }

  @Get('passes/active')
  async getActivePasses(@Req() req: any) {
    return this.visitorsService.getActivePasses(req.user.userId);
  }

  @Patch('passes/:id/cancel')
  async cancelPass(@Param('id') id: string, @Req() req: any) {
    return this.visitorsService.cancelPass(id, req.user.userId);
  }

  @Post('passes/:id/entry')
  async markEntry(@Param('id') id: string) {
    return this.visitorsService.markEntry(id);
  }

  @Post('passes/:id/exit')
  async markExit(@Param('id') id: string) {
    return this.visitorsService.markExit(id);
  }
}
