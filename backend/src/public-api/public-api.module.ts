import { Module, MiddlewareConsumer, RequestMethod } from '@nestjs/common';
import { PublicApiController } from './public-api.controller';
import { ApiKeyGuard } from './api-key.guard';

@Module({
  controllers: [PublicApiController],
  providers: [ApiKeyGuard],
})
export class PublicApiModule {
  configure(consumer: MiddlewareConsumer){
    consumer.apply(ApiKeyGuard).forRoutes({ path: 'v1/*', method: RequestMethod.ALL });
  }
}
