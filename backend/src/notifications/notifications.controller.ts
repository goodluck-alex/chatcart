import { Controller, Get, Post, Query } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { ApiTags } from '@nestjs/swagger';
import { SavedSearchAlertsService } from './saved-search.processor';
import { FcmService } from './fcm.service';

@ApiTags('notifications')
@Controller('notifications')
export class NotificationsController {
  constructor(
    private prisma: PrismaService,
    private alerts: SavedSearchAlertsService,
    private fcm: FcmService
  ){}
  @Get() list(@Query('userId') userId:string){
    return this.prisma.notification.findMany({ where:{ userId }, orderBy:{ createdAt:'desc'}, take:50 });
  }
  @Post('saved-search/run')
  runAlerts(@Query('minutes') minutes?: string){
    return this.alerts.run(Number(minutes)||30);
  }
  @Post('push/test')
  testPush(){
    return this.fcm.sendToUser('demo', 'ChatCart test', 'New message from Ivan – Toyota Premio');
  }
}
