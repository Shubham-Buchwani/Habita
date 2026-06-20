import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './modules/auth/auth.module';
import { SocietiesModule } from './modules/societies/societies.module';
import { PrismaModule } from './prisma/prisma.module';
import { ComplaintsModule } from './modules/complaints/complaints.module';
import { BillingModule } from './modules/billing/billing.module';
import { NoticesModule } from './modules/notices/notices.module';
import { AiModule } from './modules/ai/ai.module';
import { AdminModule } from './modules/admin/admin.module';
import { UsersModule } from './modules/users/users.module';
// Note: ConfigModule is commonly used in NestJS for env vars, we can add it later if needed.

import { CommunityModule } from './modules/community/community.module';

@Module({
  imports: [PrismaModule, AuthModule, SocietiesModule, ComplaintsModule, BillingModule, NoticesModule, AiModule, AdminModule, UsersModule, CommunityModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
