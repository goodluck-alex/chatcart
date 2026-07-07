import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags, ApiQuery } from '@nestjs/swagger';
import { AnalyticsService } from './analytics.service';

@ApiTags('analytics')
@Controller('analytics')
export class AnalyticsController {
  constructor(private svc: AnalyticsService) {}

  @Get('seller/:sellerId')
  @ApiQuery({ name:'range', required:false, enum:['7d','30d','90d']})
  seller(@Param('sellerId') id:string, @Query('range') range: '7d'|'30d'|'90d' = '30d'){
    return this.svc.sellerOverview(id, range);
  }

  @Get('store/:slug')
  store(@Param('slug') slug:string, @Query('range') range:'7d'|'30d'|'90d'='30d'){
    return this.svc.storeAnalytics(slug, range);
  }

  @Get('listing/:id')
  listing(@Param('id') id:string){
    return this.svc.listingInsights(id);
  }
}
