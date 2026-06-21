import { Controller, Get, Post, Body, Param, Req, UseGuards, ForbiddenException } from '@nestjs/common';
import { AdminService } from './admin.service';
import { PrismaService } from '../../prisma/prisma.service';
import { AuthTokenPayload } from '@societyos/shared-types';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { TenantScopeGuard } from '../auth/tenant-scope.guard';

@Controller('admin')
@UseGuards(JwtAuthGuard, TenantScopeGuard)
export class AdminController {
  constructor(
    private readonly adminService: AdminService,
    private readonly prisma: PrismaService
  ) {}

  private async getAdminContext(userId: string) {
    const committeeRole = await this.prisma.committeeMember.findFirst({ where: { userId } });
    if (!committeeRole) {
      throw new ForbiddenException('Access denied: You are not a committee member of any society.');
    }
    return { societyId: committeeRole.societyId };
  }

  @Get('dashboard/metrics')
  async getMetrics(@Req() req: any) {
    const user = req.user as AuthTokenPayload;
    const ctx = await this.getAdminContext(user.userId);
    return this.adminService.getMetrics(ctx);
  }

  @Get('complaints')
  async getComplaints(@Req() req: any) {
    const user = req.user as AuthTokenPayload;
    const ctx = await this.getAdminContext(user.userId);
    return this.adminService.getComplaints(ctx);
  }

  @Get('notices')
  async getNotices(@Req() req: any) {
    const user = req.user as AuthTokenPayload;
    const ctx = await this.getAdminContext(user.userId);
    return this.adminService.getNotices(ctx);
  }

  @Post('notices')
  async createNotice(@Req() req: any, @Body() body: any) {
    const user = req.user as AuthTokenPayload;
    const ctx = await this.getAdminContext(user.userId);
    return this.adminService.createNotice(ctx, { ...body, createdBy: user.userId });
  }

  @Get('approvals')
  async getApprovals(@Req() req: any) {
    const user = req.user as AuthTokenPayload;
    const ctx = await this.getAdminContext(user.userId);
    return this.adminService.getPendingApprovals(ctx);
  }

  @Post('approvals/:id/approve')
  async approveResident(@Req() req: any, @Param('id') id: string) {
    const user = req.user as AuthTokenPayload;
    const ctx = await this.getAdminContext(user.userId);
    return this.adminService.approveResident(ctx, id, user.userId);
  }

  @Post('invoices/generate')
  async generateInvoices(@Req() req: any, @Body() body: { billingPeriod: string }) {
    const user = req.user as AuthTokenPayload;
    const ctx = await this.getAdminContext(user.userId);
    return this.adminService.generateInvoices(ctx, body.billingPeriod);
  }

  @Get('invoices/generate')
  async generateInvoicesGet(@Req() req: any) {
    const user = req.user as AuthTokenPayload;
    const ctx = await this.getAdminContext(user.userId);
    return this.adminService.generateInvoices(ctx, new Date().toISOString().slice(0, 7));
  }

  @Get('financial-summary')
  async getFinancialSummary(@Req() req: any) {
    const user = req.user as AuthTokenPayload;
    const ctx = await this.getAdminContext(user.userId);
    return this.adminService.getFinancialSummary(ctx);
  }

  @Get('visitors')
  async getVisitors(@Req() req: any) {
    const user = req.user as AuthTokenPayload;
    const ctx = await this.getAdminContext(user.userId);
    return this.adminService.getVisitorsDashboard(ctx);
  }

  @Get('amenities')
  async getAmenities(@Req() req: any) {
    const user = req.user as AuthTokenPayload;
    const ctx = await this.getAdminContext(user.userId);
    return this.adminService.getAmenitiesDashboard(ctx);
  }

  @Get('staff')
  async getStaff(@Req() req: any) {
    const user = req.user as AuthTokenPayload;
    const ctx = await this.getAdminContext(user.userId);
    return this.adminService.getStaffDashboard(ctx);
  }

  @Get('security')
  async getSecurity(@Req() req: any) {
    const user = req.user as AuthTokenPayload;
    const ctx = await this.getAdminContext(user.userId);
    return this.adminService.getSecurityDashboard(ctx);
  }
}
