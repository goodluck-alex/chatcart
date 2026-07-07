import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiSecurity, ApiOperation } from '@nestjs/swagger';
import { ListingsService } from '../listings/listings.service';
import { SearchService } from '../search/search.service';

@ApiTags('public-v1')
@ApiSecurity('api-key')
@Controller('v1')
export class PublicApiController {
  constructor(
    private listings: ListingsService,
    private search: SearchService,
  ){}

  @Get('listings')
  @ApiOperation({ summary: 'Public Listings API – no auth wall, API-key rate limited' })
  list(@Query() q:any){
    return this.listings.search(q);
  }

  @Get('search')
  searchNL(@Query('q') q:string){
    return this.search.intelligent(q||'');
  }

  @Get('categories')
  categories(){
    // proxy to CategoriesService in prod
    return { data: 'GET /api/categories – use public mirror /v1/categories' };
  }

  @Get('docs')
  docs(){
    return {
      name: 'ChatCart Public API v1',
      baseUrl: 'https://api.chatcart.com/v1',
      auth: 'X-API-Key: cc_live_...',
      rateLimits: { free: '120 req/min', pro: '1200 req/min' },
      endpoints: [
        'GET /v1/listings?query=&category=&city=&country=UG|KE|TZ|RW',
        'GET /v1/search?q=natural language',
        'GET /v1/categories',
        'GET /v1/stores/:slug',
      ],
      sdks: ['javascript', 'python – coming'],
      portal: 'https://chatcart.com/developers'
    };
  }
}
