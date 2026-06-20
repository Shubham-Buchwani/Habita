import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import * as crypto from 'crypto';

@Injectable()
export class BillingService {
  private readonly logger = new Logger(BillingService.name);
  private razorpayKeyId: string;
  private razorpayKeySecret: string;

  constructor(private prisma: PrismaService) {
    this.razorpayKeyId = process.env.RAZORPAY_KEY_ID || '';
    this.razorpayKeySecret = process.env.RAZORPAY_KEY_SECRET || '';

    if (!this.razorpayKeyId || this.razorpayKeyId === 'rzp_test_xxxxxxxxxxxx') {
      this.logger.warn('Razorpay keys not configured. Payment features will not work.');
    }
  }

  // ─── Invoice Queries ──────────────────────────────────
  async getPendingInvoices(context: { flatId: string }) {
    const invoices = await this.prisma.invoice.findMany({
      where: { flatId: context.flatId, status: { in: ['pending', 'overdue'] } },
      orderBy: { dueDate: 'asc' },
    });
    return { success: true, data: invoices };
  }

  async getPaymentHistory(context: { flatId: string }) {
    const payments = await this.prisma.payment.findMany({
      where: { flatId: context.flatId },
      include: { invoice: true },
      orderBy: { createdAt: 'desc' },
    });
    return { success: true, data: payments };
  }

  // ─── Razorpay Order Creation ──────────────────────────
  async createPaymentOrder(invoiceId: string) {
    const invoice = await this.prisma.invoice.findUnique({ where: { id: invoiceId } });
    if (!invoice) throw new NotFoundException('Invoice not found');
    if (invoice.status === 'paid') throw new BadRequestException('Invoice is already paid');

    // If we already have an order for this invoice, return it
    if (invoice.razorpayOrderId) {
      return {
        success: true,
        data: {
          orderId: invoice.razorpayOrderId,
          amount: Number(invoice.totalDue) * 100, // paise
          currency: 'INR',
          razorpayKeyId: this.razorpayKeyId,
          invoiceId: invoice.id,
        }
      };
    }

    // Create Razorpay order via their API
    const auth = Buffer.from(`${this.razorpayKeyId}:${this.razorpayKeySecret}`).toString('base64');
    const amountInPaise = Math.round(Number(invoice.totalDue) * 100);

    try {
      const response = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${auth}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: amountInPaise,
          currency: 'INR',
          receipt: invoice.id,
          notes: {
            invoiceId: invoice.id,
            societyId: invoice.societyId,
            flatId: invoice.flatId,
          }
        }),
      });

      if (!response.ok) {
        const err = await response.text();
        this.logger.error(`Razorpay order creation failed: ${err}`);
        throw new BadRequestException('Failed to create payment order');
      }

      const order = await response.json();

      // Store the order ID on the invoice
      await this.prisma.invoice.update({
        where: { id: invoiceId },
        data: { razorpayOrderId: order.id },
      });

      return {
        success: true,
        data: {
          orderId: order.id,
          amount: amountInPaise,
          currency: 'INR',
          razorpayKeyId: this.razorpayKeyId,
          invoiceId: invoice.id,
        }
      };
    } catch (error: any) {
      this.logger.error('Razorpay order creation error', error.message);
      throw new BadRequestException('Failed to create payment order. Ensure Razorpay keys are configured.');
    }
  }

  // ─── Razorpay Payment Verification ────────────────────
  async verifyPayment(data: {
    razorpay_payment_id: string;
    razorpay_order_id: string;
    razorpay_signature: string;
    invoiceId: string;
  }) {
    // Verify signature
    const body = `${data.razorpay_order_id}|${data.razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac('sha256', this.razorpayKeySecret)
      .update(body)
      .digest('hex');

    if (expectedSignature !== data.razorpay_signature) {
      this.logger.error('Payment signature verification failed');
      throw new BadRequestException('Payment verification failed: invalid signature');
    }

    // Find the invoice
    const invoice = await this.prisma.invoice.findUnique({ where: { id: data.invoiceId } });
    if (!invoice) throw new NotFoundException('Invoice not found');

    // Transaction: create payment + mark invoice as paid
    await this.prisma.$transaction([
      this.prisma.payment.create({
        data: {
          invoiceId: invoice.id,
          societyId: invoice.societyId,
          flatId: invoice.flatId,
          amountPaid: invoice.totalDue,
          paymentMethod: 'upi', // Razorpay will tell us, but for now default
          paymentType: 'online',
          razorpayPaymentId: data.razorpay_payment_id,
          razorpayOrderId: data.razorpay_order_id,
          status: 'captured',
          idempotencyKey: `rzp-${data.razorpay_payment_id}`,
          paidAt: new Date(),
        }
      }),
      this.prisma.invoice.update({
        where: { id: invoice.id },
        data: { status: 'paid' },
      }),
    ]);

    return { success: true, message: 'Payment verified and recorded successfully' };
  }

  // ─── Razorpay Webhook Handler ─────────────────────────
  async handleWebhook(body: any, signature: string) {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || '';
    if (!webhookSecret) {
      this.logger.warn('Razorpay webhook secret not configured');
      return { success: false };
    }

    const expectedSignature = crypto
      .createHmac('sha256', webhookSecret)
      .update(JSON.stringify(body))
      .digest('hex');

    if (expectedSignature !== signature) {
      this.logger.error('Webhook signature mismatch');
      return { success: false };
    }

    const event = body.event;
    if (event === 'payment.captured') {
      const payment = body.payload.payment.entity;
      const orderId = payment.order_id;

      // Find the invoice by Razorpay order ID
      const invoice = await this.prisma.invoice.findFirst({
        where: { razorpayOrderId: orderId }
      });

      if (invoice && invoice.status !== 'paid') {
        // Check if payment already recorded (idempotency)
        const existing = await this.prisma.payment.findUnique({
          where: { razorpayPaymentId: payment.id }
        });

        if (!existing) {
          await this.prisma.$transaction([
            this.prisma.payment.create({
              data: {
                invoiceId: invoice.id,
                societyId: invoice.societyId,
                flatId: invoice.flatId,
                amountPaid: invoice.totalDue,
                paymentMethod: payment.method || 'upi',
                paymentType: 'online',
                razorpayPaymentId: payment.id,
                razorpayOrderId: orderId,
                status: 'captured',
                idempotencyKey: `webhook-${payment.id}`,
                paidAt: new Date(),
              }
            }),
            this.prisma.invoice.update({
              where: { id: invoice.id },
              data: { status: 'paid' },
            }),
          ]);
        }
      }
    }

    return { success: true };
  }

  // ─── Invoice Generation Engine ────────────────────────
  async generateMonthlyInvoices(societyId: string, billingPeriod: string) {
    // Fetch billing config
    const config = await this.prisma.billingConfig.findUnique({
      where: { societyId },
    });

    if (!config) {
      throw new BadRequestException('Billing configuration not found for this society. Please set up billing first.');
    }

    // Fetch all active flats
    const flats = await this.prisma.flat.findMany({
      where: { societyId, ownershipStatus: { not: 'vacant' } },
    });

    const rateTable = config.rateTable as Record<string, number>;
    const dueDate = new Date();
    dueDate.setDate(config.dueDay);
    // Set to next month if we're past the due day
    if (new Date().getDate() > config.dueDay) {
      dueDate.setMonth(dueDate.getMonth() + 1);
    }

    let created = 0;
    let skipped = 0;

    for (const flat of flats) {
      // Skip if invoice already exists for this period
      const existing = await this.prisma.invoice.findFirst({
        where: {
          societyId,
          flatId: flat.id,
          billingPeriod,
          invoiceType: 'maintenance',
        },
      });

      if (existing) {
        skipped++;
        continue;
      }

      // Calculate amount based on billing model
      let amount = 0;
      if (config.billingModel === 'flat_rate') {
        amount = rateTable['default'] || 0;
      } else if (config.billingModel === 'per_flat_type') {
        amount = rateTable[flat.flatType || ''] || rateTable['default'] || 0;
      } else if (config.billingModel === 'per_sqft') {
        const rate = rateTable['per_sqft'] || 0;
        amount = rate * Number(flat.areaSqft || 0);
      }

      if (amount <= 0) {
        skipped++;
        continue;
      }

      await this.prisma.invoice.create({
        data: {
          societyId,
          flatId: flat.id,
          billingPeriod,
          description: `Maintenance Charges - ${billingPeriod}`,
          amountDue: amount,
          lateFeeApplied: 0,
          totalDue: amount,
          dueDate,
          status: 'pending',
          invoiceType: 'maintenance',
        },
      });
      created++;
    }

    return {
      success: true,
      data: { created, skipped, total: flats.length },
      message: `Generated ${created} invoices, skipped ${skipped} (already exist or zero amount).`,
    };
  }
}
