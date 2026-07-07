import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
@Injectable()
export class ChatService {
  constructor(private prisma: PrismaService){}
  threads(userId:string){
    return this.prisma.chatThread.findMany({ where: { OR:[{buyerId:userId},{sellerId:userId}] }, include:{ listing:{select:{title:true}}, messages:{take:1, orderBy:{createdAt:'desc'}}}, orderBy:{lastMessageAt:'desc'}});
  }
  async send(threadId:string, senderId:string, text?:string, imageUrl?:string){
    const msg = await this.prisma.chatMessage.create({ data:{ threadId, senderId, text, imageUrl }});
    await this.prisma.chatThread.update({ where:{id:threadId}, data:{ lastMessageAt:new Date() }});
    return msg;
  }
}
