import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService){}
  me(id:string){ return this.prisma.user.findUnique({ where:{id}, select:{ id:true, name:true, email:true, phone:true, phoneVerified:true, emailVerified:true, city:true }}); }
}
