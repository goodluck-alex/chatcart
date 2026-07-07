import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { CategoriesModule } from './categories/categories.module';
import { ListingsModule } from './listings/listings.module';
import { StoresModule } from './stores/stores.module';
import { SearchModule } from './search/search.module';
import { ChatModule } from './chat/chat.module';
import { AiModule } from './ai/ai.module';
import { UploadModule } from './upload/upload.module';
import { TrustModule } from './trust/trust.module';
import { ReviewsModule } from './reviews/reviews.module';
import { NotificationsModule } from './notifications/notifications.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { VoiceModule } from './voice/voice.module';
import { I18nModule } from './i18n/i18n.module';
import { PublicApiModule } from './public-api/public-api.module';
import { ReferralModule } from './referral/referral.module';
import { PaymentsModule } from './payments/payments.module';
import { PrismaModule } from './common/prisma.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 120 }]),
    PrismaModule,
    I18nModule,
    AuthModule,
    UsersModule,
    CategoriesModule,
    ListingsModule,
    StoresModule,
    SearchModule,
    ChatModule,
    AiModule,
    UploadModule,
    TrustModule,
    ReviewsModule,
    NotificationsModule,
    AnalyticsModule,
    VoiceModule,
    PublicApiModule,
    ReferralModule,
    PaymentsModule,
  ],
})
export class AppModule {}
