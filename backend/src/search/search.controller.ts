import { Controller, Get, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { SearchService } from './search.service';
import { MeiliService } from './meilisearch.service';
@ApiTags('search')
@Controller('search')
export class SearchController {
  constructor(private svc:SearchService, private meili: MeiliService){}
  @Get() intelligent(@Query('q') q:string){ return this.svc.intelligent(q||''); }
  @Get('stats') stats(){ return this.meili.stats(); }
  @Post('reindex') reindex(){ return this.meili.fullReindex(); }
}
