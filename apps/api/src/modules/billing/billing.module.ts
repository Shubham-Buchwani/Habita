import { Module } from '@nestjs/common';
import { BillingController } from './billing.controller';
import { BillingService } from './billing.service';
import { BillingCronService } from './billing-cron.service';

@Module({
  controllers: [BillingController],
  providers: [BillingService, BillingCronService]
})
export class BillingModule {}
