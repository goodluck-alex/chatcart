import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { MeiliSearch } from 'meilisearch';

@Injectable()
export class MeiliService implements OnModuleInit {
  private client?: MeiliSearch;
  private indexName = 'listings';
  private logger = new Logger(MeiliService.name);
  private enabled = false;

  constructor(private prisma: PrismaService) {}

  async onModuleInit() {
    const host = process.env.MEILISEARCH_HOST;
    if (!host || process.env.SEARCH_PROVIDER !== 'meilisearch') {
      this.logger.log('Meilisearch disabled – using Postgres FTS');
      return;
    }
    try {
      this.client = new MeiliSearch({ host, apiKey: process.env.MEILISEARCH_KEY });
      await this.ensureIndex();
      this.enabled = true;
      this.logger.log('Meilisearch connected – typo-tolerant ranking enabled');
    } catch (e) {
      this.logger.warn('Meili connect failed, fallback Postgres: ' + e);
    }
  }

  private async ensureIndex(){
    if(!this.client) return;
    const idx = this.client.index(this.indexName);
    try { await this.client.getIndex(this.indexName); }
    catch { await this.client.createIndex(this.indexName, { primaryKey: 'id' }); }

    // --- Searchable / filterable ---
    await idx.updateFilterableAttributes([
      'categoryId','category','city','district','country',
      'price','condition','status','featured',
      'storeVerified','brand','year','fuel','transmission',
      'bedrooms','furnished'
    ]);
    await idx.updateSortableAttributes([
      'price','createdAt','viewCount','favoriteCount','trustBoost'
    ]);
    await idx.updateSearchableAttributes([
      'title','description','tags','brand','model','storeName'
    ]);

    // --- Ranking rules – ChatCart tuned ---
    // words > typo > proximity > attribute > sort > exactness > ...
    await idx.updateRankingRules([
      'words',
      'typo',
      'proximity',
      'attribute',
      'sort',
      'exactness',
      'featured:desc',
      'trustBoost:desc',
      'viewCount:desc',
      'createdAt:desc'
    ]);

    // --- Typo tolerance ---
    await idx.updateTypoTolerance({
      enabled: true,
      minWordSizeForTypos: { oneTypo: 4, twoTypos: 8 },
      disableOnWords: [],
      disableOnAttributes: []
    });

    // --- Pagination ---
    await idx.updatePagination({ maxTotalHits: 5000 });

    // --- Synonyms – Uganda marketplace ===
    // phones, cars, property local terms
    await idx.updateSynonyms({
      'premio': ['toyota premio', 'premio'],
      'harrier': ['toyota harrier', 'harier'], // common misspelling
      'iphone': ['iphone', 'apple phone', 'ios phone'],
      'samsung': ['samsung', 'galaxy', 'sam Sung'],
      'plot': ['land', 'kibanja', 'plot', 'ekibanja'],
      'apartment': ['apartment', 'flat', 'muzigo', 'rental'],
      'boda': ['motorcycle', 'boda boda', 'boxer', 'bajaj'],
      'laptop': ['laptop', 'computer', 'notebook', 'comp'],
      'kampala': ['kla', 'kampala', 'central'],
      'mbarara': ['mbra', 'mbarara'],
      'furnished': ['furnished', 'fully furnished', 'furn'],
      'duty paid': ['duty paid', 'duty', 'tax paid', 'URA paid'],
    });

    // --- Stop words – English + Luganda mix, low signal ---
    await idx.updateStopWords([
      'a','an','the','in','on','at','for','to','of','and','or',
      'ni','mu','ku','nga','ne','buy','sell','for sale','looking',
      'urgent','call','whatsapp'
    ]);

    // --- Distinct – prevent duplicate listings in results ---
    await idx.updateDistinctAttribute('duplicateOf');

    // --- Faceting ---
    await idx.updateFaceting({ maxValuesPerFacet: 100, sortFacetValuesBy: { '*': 'alpha' } });

    // --- Proximity precision ---
    await idx.updateProximityPrecision('byWord');

    this.logger.log('Meilisearch index tuned: typo-tolerant, Uganda synonyms, trustBoost ranking');
  }

  // --- Indexing ---
  async indexListing(id: string){
    if(!this.enabled || !this.client) return;
    const l = await this.prisma.listing.findUnique({
      where:{id},
      include:{ 
        category:{ select:{ slug:true, name:true }},
        store:{ select:{ name:true, slug:true, verified:true }},
        seller: { include: { trustScore: true }}
      }
    });
    if(!l || l.status !== 'ACTIVE') return;

    const attrs = l.attributes as any || {};
    const trustBoost = l.store?.verified ? 15 : 0 + (l.seller.trustScore?.score || 50)/10;

    await this.client.index(this.indexName).addDocuments([{
      id: l.id,
      title: l.title,
      description: l.description,
      price: Number(l.price),
      currency: l.currency,
      city: l.city,
      district: l.district,
      country: l.country,
      categoryId: l.categoryId,
      category: l.category.slug,
      condition: l.condition,
      featured: l.featured,
      tags: l.tags,
      createdAt: l.createdAt.getTime(),
      viewCount: l.viewCount,
      favoriteCount: l.favoriteCount,
      storeName: l.store?.name || null,
      storeVerified: l.store?.verified || false,
      trustBoost,
      // flattened attributes for faceting
      brand: attrs.brand || null,
      model: attrs.model || null,
      year: attrs.year || null,
      fuel: attrs.fuel || null,
      transmission: attrs.transmission || null,
      mileage: attrs.mileage || null,
      bedrooms: attrs.bedrooms || null,
      bathrooms: attrs.bathrooms || null,
      furnished: attrs.furnished || null,
      // duplicate tracking
      duplicateOf: l.duplicateOf || null,
      // geo for future
      _geo: l.lat && l.lng ? { lat: l.lat, lng: l.lng } : undefined,
      status: 'ACTIVE',
    }], { primaryKey: 'id' });
  }

  async deleteListing(id:string){
    if(!this.enabled || !this.client) return;
    await this.client.index(this.indexName).deleteDocument(id).catch(()=>{});
  }

  // --- Search with typo tolerance + ranking ---
  async search(q: string, filters:any = {}){
    if(!this.enabled || !this.client) throw new Error('meili disabled');
    const filter:string[] = ['status = ACTIVE'];
    if(filters.city) filter.push(`city = "${filters.city}"`);
    if(filters.district) filter.push(`district = "${filters.district}"`);
    if(filters.category) filter.push(`category = "${filters.category}"`);
    if(filters.categoryId) filter.push(`categoryId = "${filters.categoryId}"`);
    if(filters.minPrice) filter.push(`price >= ${filters.minPrice}`);
    if(filters.maxPrice) filter.push(`price <= ${filters.maxPrice}`);
    if(filters.condition) filter.push(`condition = ${filters.condition}`);
    if(filters.verified) filter.push(`storeVerified = true`);
    if(filters.brand) filter.push(`brand = "${filters.brand}"`);
    if(filters.fuel) filter.push(`fuel = "${filters.fuel}"`);
    if(filters.bedrooms) filter.push(`bedrooms = ${filters.bedrooms}`);

    const sort = filters.sort || [
      'featured:desc',
      'trustBoost:desc',
      'viewCount:desc',
      'createdAt:desc'
    ];

    const res = await this.client.index(this.indexName).search(q, {
      filter,
      sort,
      limit: filters.limit || 24,
      offset: filters.offset || 0,
      attributesToHighlight: ['title','description'],
      highlightPreTag: '<mark class="bg-yellow-100">',
      highlightPostTag: '</mark>',
      matchingStrategy: 'all',
      showMatchesPosition: true,
      // typo tolerant is index-level
    });
    return res;
  }

  // --- Natural language + geo ---
  async intelligentSearch(nl: string){
    // reuse backend SearchService parser, then meili
    return this.search(nl, {});
  }

  // --- Full reindex with batching ---
  async fullReindex(batch = 500){
    if(!this.enabled || !this.client) return { indexed:0, note:'meili disabled' };
    const idx = this.client.index(this.indexName);
    // clear first for clean slate
    await idx.deleteAllDocuments();
    let skip = 0, total = 0;
    while(true){
      const chunk = await this.prisma.listing.findMany({
        where:{ status:'ACTIVE' },
        include:{ category:true, store:true, seller:{ include:{ trustScore:true } } },
        skip, take: batch,
        orderBy:{ createdAt:'desc' }
      });
      if(chunk.length===0) break;
      const docs = chunk.map(l=>{
        const a = l.attributes as any || {};
        const trustBoost = (l.store?.verified ? 15 : 0) + ((l.seller.trustScore?.score||50)/10);
        return {
          id:l.id, title:l.title, description:l.description,
          price:Number(l.price), currency:l.currency,
          city:l.city, district:l.district, country:l.country,
          categoryId:l.categoryId, category:l.category.slug,
          condition:l.condition, featured:l.featured,
          tags:l.tags, createdAt:l.createdAt.getTime(),
          viewCount:l.viewCount, favoriteCount:l.favoriteCount,
          storeName:l.store?.name || null, storeVerified: l.store?.verified || false,
          trustBoost,
          brand:a.brand||null, model:a.model||null, year:a.year||null,
          fuel:a.fuel||null, transmission:a.transmission||null,
          bedrooms:a.bedrooms||null, bathrooms:a.bathrooms||null, furnished:a.furnished||null,
          duplicateOf: l.duplicateOf || null,
          _geo: l.lat && l.lng ? { lat:l.lat, lng:l.lng } : undefined,
          status:'ACTIVE'
        };
      });
      await idx.addDocuments(docs);
      total += docs.length;
      skip += batch;
      this.logger.log(`Meili reindex: ${total}…`);
      if(chunk.length < batch) break;
    }
    this.logger.log(`Meili reindex complete: ${total} listings`);
    return { indexed: total };
  }

  // --- Stats ---
  async stats(){
    if(!this.enabled || !this.client) return { enabled:false };
    const idx = this.client.index(this.indexName);
    const s = await idx.getStats();
    const settings = {
      ranking: await idx.getRankingRules(),
      synonyms: Object.keys(await idx.getSynonyms()).length,
      stopWords: (await idx.getStopWords()).length
    };
    return { enabled:true, ...s, settings };
  }
}
