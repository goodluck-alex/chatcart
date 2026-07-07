import { Controller, Get, Post, Query, Param, Body } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ReferralService } from './referral.service';

@ApiTags('referral')
@Controller('referral')
export class ReferralController {
  constructor(private svc: ReferralService){}

  @Get(':userId/invite')
  invite(@Param('userId') userId:string){
    return this.svc.createInvite(userId);
  }

  @Post('redeem')
  redeem(@Body() b:{ refCode:string; newUserId:string }){
    return this.svc.redeem(b.refCode, b.newUserId);
  }

  @Get(':userId/stats')
  stats(@Param('userId') userId:string){
    return this.svc.stats(userId);
  }
}
