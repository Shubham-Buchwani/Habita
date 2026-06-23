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
import { CommunityModule } from './modules/community/community.module';
import { VisitorsModule } from './modules/visitors/visitors.module';
import { AmenitiesModule } from './modules/amenities/amenities.module';
import { StaffModule } from './modules/staff/staff.module';
import { SystemAdminModule } from './modules/system-admin/system-admin.module';

import { ScheduleModule } from '@nestjs/schedule';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { GalleryModule } from './modules/gallery/gallery.module';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    SocietiesModule,
    ComplaintsModule,
    BillingModule,
    NoticesModule,
    AiModule,
    AdminModule,
    UsersModule,
    CommunityModule,
    VisitorsModule,
    AmenitiesModule,
    StaffModule,
    SystemAdminModule,
    ScheduleModule.forRoot(),
    NotificationsModule,
    GalleryModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
