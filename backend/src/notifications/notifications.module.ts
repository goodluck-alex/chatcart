import { Module } from '@nestjs/common';
import { NotificationsController } from './notifications.controller';
import { SavedSearchAlertsService } from './saved-search.processor';
import { FcmService } from './fcm.service';
import { EmailService } from './email.service';
@Module({
  controllers: [NotificationsController],
  providers: [SavedSearchAlertsService, FcmService, EmailService],
  exports: [SavedSearchAlertsService, FcmService, EmailService],
})
export class NotificationsModule {}
