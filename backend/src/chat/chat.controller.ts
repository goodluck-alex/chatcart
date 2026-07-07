import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ChatService } from './chat.service';
@ApiTags('chat')
@Controller('chat')
export class ChatController {
  constructor(private svc:ChatService){}
  @Get('threads') threads(@Query('userId') userId:string){ return this.svc.threads(userId||'demo'); }
  @Post('message') send(@Body() b:any){ return this.svc.send(b.threadId, b.senderId, b.text, b.imageUrl); }
}
