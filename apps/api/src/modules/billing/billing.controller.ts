import { Controller, Get, Post, Body, Req, UseGuards, Headers, RawBodyRequest } from '@nestjs/common';
import { BillingService } from './billing.service';
import { PrismaService } from '../../prisma/prisma.service';
import { AuthTokenPayload } from '@societyos/shared-types';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { TenantScopeGuard } from '../auth/tenant-scope.guard';

@Controller('billing')
export class BillingController {
  constructor(
    private readonly billingService: BillingService,
    private readonly prisma: PrismaService
  ) {}

  private async getUserContext(userId: string, societyId?: string) {
    const flatRes = await this.prisma.flatResident.findFirst({ where: { userId } });
    return {
      userId: userId,
      societyId: societyId || flatRes?.societyId || '',
      flatId: flatRes?.flatId || '',
    };
  }

  @Get('invoices/pending')
  @UseGuards(JwtAuthGuard, TenantScopeGuard)
  async getPendingInvoices(@Req() req: any) {
    const user = req.user as AuthTokenPayload;
    const ctx = await this.getUserContext(user.userId, user.societyId);
    return this.billingService.getPendingInvoices(ctx);
  }

  @Get('payments/history')
  @UseGuards(JwtAuthGuard, TenantScopeGuard)
  async getPaymentHistory(@Req() req: any) {
    const user = req.user as AuthTokenPayload;
    const ctx = await this.getUserContext(user.userId, user.societyId);
    return this.billingService.getPaymentHistory(ctx);
  }

  @Post('payments/create-order')
  @UseGuards(JwtAuthGuard, TenantScopeGuard)
  async createPaymentOrder(@Body() data: { invoiceId: string }) {
    return this.billingService.createPaymentOrder(data.invoiceId);
  }

  @Post('payments/verify')
  @UseGuards(JwtAuthGuard, TenantScopeGuard)
  async verifyPayment(@Body() data: {
    razorpay_payment_id: string;
    razorpay_order_id: string;
    razorpay_signature: string;
    invoiceId: string;
  }) {
    return this.billingService.verifyPayment(data);
  }

  // Webhook — no auth guard, Razorpay calls this directly
  @Post('webhook/razorpay')
  async handleWebhook(
    @Body() body: any,
    @Headers('x-razorpay-signature') signature: string,
  ) {
    return this.billingService.handleWebhook(body, signature);
  }
}
