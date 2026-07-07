import { Body, Controller, Post, Get, Query } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { ApiTags } from '@nestjs/swagger';
@ApiTags('reviews')
@Controller('reviews')
export class ReviewsController {
  constructor(private prisma: PrismaService){}
  @Post() create(@Body() dto:any){ return this.prisma.review.create({ data: dto }); }
  @Get() list(@Query('revieweeId') id:string){ return this.prisma.review.findMany({ where: id?{revieweeId:id}:{}, orderBy:{createdAt:'desc'}}); }
}
