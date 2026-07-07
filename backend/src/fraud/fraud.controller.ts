import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { FraudService } from './fraud.service';

@ApiTags('fraud')
@Controller('fraud')
export class FraudController {
  constructor(private svc: FraudService){}
  @Post('score')
  score(@Body() body:any){ return this.svc.score(body); }
  @Get('listing/:id')
  check(@Param('id') id:string){ return this.svc.checkListing(id); }
  @Get('health')
  health(){ return { model:'chatcart-fraud-v2.1', features:['advance_fee','price_anomaly','urgency','quality','trust','velocity','reports','ml_anomaly'], updated:'2026-07-07' }; }
}
