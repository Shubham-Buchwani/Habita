import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { PrismaService } from '../../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';

const ENGAGEMENT_MESSAGES = [
  "Did you check the notice board today? No? You should!",
  "Habita: Because WhatsApp groups are too noisy. Come say hi!",
  "Your society admin misses you... log in to Habita!",
  "Got a leaky tap? Raise a maintenance request in 10 seconds flat.",
  "Check out what's happening in your society today!"
];

@Injectable()
export class EngagementCronService {
  private readonly logger = new Logger(EngagementCronService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService
  ) {}

  // Run every Friday at Noon
  @Cron('0 12 * * 5')
  async handleEngagementMemes() {
    this.logger.log('Running Engagement Meme Cron');
    
    const activeUsers = await this.prisma.user.findMany({
      where: {
        isActive: true,
        fcmToken: { not: null }
      },
      select: { fcmToken: true }
    });

    const tokens = activeUsers.map(u => u.fcmToken).filter(Boolean) as string[];
    
    if (tokens.length > 0) {
      const message = ENGAGEMENT_MESSAGES[Math.floor(Math.random() * ENGAGEMENT_MESSAGES.length)];
      this.logger.log(`Dispatching engagement message to ${tokens.length} users.`);
      
      await this.notificationsService.sendPushNotification(
        tokens,
        'Knock Knock! 🚪',
        message,
        { route: '/(resident)/(tabs)/home' }
      );
    }
  }
}
