import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
@Injectable()
export class TrustService {
  constructor(private prisma: PrismaService){}
  async score(userId:string){
    let s = await this.prisma.trustScore.findUnique({ where:{userId}});
    if(!s) s = await this.prisma.trustScore.create({ data:{ userId, score:50 }});
    return s;
  }
}
