import { Body, Controller, Get, Param, Post, Query, Patch } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ListingsService } from './listings.service';

@ApiTags('listings')
@Controller('listings')
export class ListingsController {
  constructor(private svc: ListingsService) {}
  @Get() search(@Query() q: any) { return this.svc.search(q); }
  @Get(':slug') get(@Param('slug') slug: string) { return this.svc.findBySlug(slug); }
  @Post() create(@Body() dto: any) { 
    // in prod use @User() guard – demo seller
    return this.svc.create(dto, dto.sellerId || 'demo-seller');
  }
  @Patch(':id/feature') feature(@Param('id') id: string) { return this.svc.feature(id); }
}
