import { Injectable, Optional } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { MeiliService } from './meilisearch.service';

@Injectable()
export class SearchService {
  constructor(
    private prisma: PrismaService,
    @Optional() private meili?: MeiliService
  ){}
  
  // Natural language parser: "Used Toyota Premio under UGX 30M in Mbarara"
  async intelligent(q: string){
    const lower = q.toLowerCase();
    const parsed:any = {};
    const brands = ['toyota','nissan','subaru','honda','mazda','bmw','mercedes','iphone','samsung','tecno','infinix','apple'];
    parsed.brand = brands.find(b=>lower.includes(b));
    const priceMatch = lower.match(/(under|below|max|less than)\s*(ugx|shs|usd|\$)?\s*([\d\.]+)\s*(m|million|k)?/);
    if(priceMatch){
      let n = parseFloat(priceMatch[3]);
      if(priceMatch[4]?.startsWith('m')) n *= 1_000_000;
      if(priceMatch[4]==='k') n *= 1_000;
      parsed.maxPrice = n;
    }
    const cities = ['kampala','mbarara','gulu','jinja','masaka','entebbe','mbale','fort portal','arua','lira','mukono'];
    parsed.city = cities.find(c=>lower.includes(c));
    if(lower.includes('used')) parsed.condition='GOOD';
    if(lower.includes('new')) parsed.condition='NEW';
    const modelMatch = lower.match(/(premio|harrier|wish|fielder|vitz|corolla|prado|rav4|forester|iphone|samsung|galaxy)/);
    if(modelMatch) parsed.model = modelMatch[1];

    // Try Meilisearch first (typo-tolerant)
    try {
      if(this.meili){
        const meiliRes:any = await (this.meili as any).search?.(q, {
          city: parsed.city,
          maxPrice: parsed.maxPrice,
          limit: 24
        });
        if(meiliRes && meiliRes.hits){
          return {
            parsed,
            query: q,
            results: meiliRes.hits,
            count: meiliRes.estimatedTotalHits ?? meiliRes.hits.length,
            engine: 'meilisearch',
            typoTolerant: true
          };
        }
      }
    } catch {}

    // Fallback Postgres
    const where:any = { status: 'ACTIVE' };
    if(parsed.city) where.city = { contains: parsed.city, mode: 'insensitive' };
    if(parsed.maxPrice) where.price = { lte: parsed.maxPrice };
    if(parsed.condition) where.condition = parsed.condition;

    const keywords = q.replace(/(under|in|used|new|for|sale)/gi,' ').trim().split(/\s+/).filter(Boolean)[0] || '';
    const items = await this.prisma.listing.findMany({
      where: {
        ...where,
        OR: keywords ? [
          { title: { contains: keywords, mode: 'insensitive' } },
          { description: { contains: q, mode: 'insensitive' } },
          { tags: { has: keywords.toLowerCase() } },
        ] : undefined
      },
      include: { images:{take:1}, category:true, store:{ select:{ name:true, verified:true } } },
      take: 24,
      orderBy: [{ featured: 'desc' }, { createdAt: 'desc' }]
    });
    return { parsed, query: q, results: items, count: items.length, engine: 'postgres' };
  }
}
