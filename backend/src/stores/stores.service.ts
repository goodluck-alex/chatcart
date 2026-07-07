import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import slugify from 'slugify';
@Injectable()
export class StoresService {
  constructor(private prisma: PrismaService){}
  getBySlug(slug: string){
    return this.prisma.store.findUnique({ where: { slug }, include: { listings: { where: { status: 'ACTIVE'}, take: 24, include:{ images:{take:1}}}}});
  }
  async create(dto:any, ownerId:string){
    const slug = slugify(dto.name, {lower:true, strict:true});
    return this.prisma.store.create({ data: { ...dto, slug, ownerId, listingLimit: 20 }});
  }
}
