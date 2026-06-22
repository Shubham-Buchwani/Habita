import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class BillingCronService {
  private readonly logger = new Logger(BillingCronService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService
  ) {}

  @Cron(CronExpression.EVERY_DAY_AT_10AM)
  async handleLateDuesReminders() {
    this.logger.log('Running Late Dues Reminder Cron');
    
    // Find pending invoices that are past their due date
    const overdueInvoices = await this.prisma.invoice.findMany({
      where: { 
        status: 'pending',
        dueDate: { lt: new Date() }
      },
      include: {
        flat: {
          include: {
            residents: {
              where: { status: 'approved' },
              include: { user: { select: { fcmToken: true } } }
            }
          }
        }
      }
    });

    const tokensToNotify = new Set<string>();
    
    for (const invoice of overdueInvoices) {
      // Calculate days overdue
      const daysOverdue = Math.floor((Date.now() - invoice.dueDate.getTime()) / (1000 * 60 * 60 * 24));
      
      // Notify if it's exactly 1 day overdue, or every 3 days thereafter (4, 7, 10...)
      if (daysOverdue > 0 && (daysOverdue === 1 || daysOverdue % 3 === 0)) {
        for (const resident of invoice.flat.residents) {
          if (resident.user?.fcmToken) {
            tokensToNotify.add(resident.user.fcmToken);
          }
        }
      }
    }

    const tokens = Array.from(tokensToNotify);
    if (tokens.length > 0) {
      this.logger.log(`Dispatching ${tokens.length} late dues push notifications.`);
      await this.notificationsService.sendPushNotification(
        tokens,
        'Action Required: Maintenance Dues',
        'Your society maintenance bill is overdue. Please log in to clear your dues.',
        { route: '/(resident)/(tabs)/billing' }
      );
    }
  }
}
