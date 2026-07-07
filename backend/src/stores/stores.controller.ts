import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { StoresService } from './stores.service';
@ApiTags('stores')
@Controller('stores')
export class StoresController {
  constructor(private svc: StoresService){}
  @Get(':slug') get(@Param('slug') slug:string){ return this.svc.getBySlug(slug); }
  @Post() create(@Body() dto:any){ return this.svc.create(dto, dto.ownerId); }
}
