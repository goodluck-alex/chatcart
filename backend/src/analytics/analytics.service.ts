import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';

type Range = '7d' | '30d' | '90d';

@Injectable()
export class AnalyticsService {
  constructor(private prisma: PrismaService) {}

  private rangeDate(range: Range){
    const days = range === '7d' ? 7 : range === '90d' ? 90 : 30;
    return new Date(Date.now() - days*86400000);
  }

  // Store / seller overview
  async sellerOverview(sellerId: string, range: Range = '30d'){
    const since = this.rangeDate(range);
    const [listings, activeCount, viewsAgg, chats, favs, topListings] = await Promise.all([
      this.prisma.listing.count({ where:{ sellerId }}),
      this.prisma.listing.count({ where:{ sellerId, status:'ACTIVE' }}),
      this.prisma.listing.aggregate({
        where:{ sellerId },
        _sum:{ viewCount:true, favoriteCount:true, shareCount:true, chatCount:true }
      }),
      this.prisma.chatMessage.count({
        where:{
          thread:{ OR: [{ buyerId: sellerId }, { sellerId }] },
          createdAt:{ gte: since }
        }
      }),
      this.prisma.favorite.count({
        where:{ listing:{ sellerId }, createdAt:{ gte: since } }
      }),
      this.prisma.listing.findMany({
        where:{ sellerId },
        orderBy:{ viewCount:'desc' },
        take:5,
        select:{ id:true, title:true, slug:true, price:true, viewCount:true, favoriteCount:true, chatCount:true, createdAt:true }
      })
    ]);

    const totalViews = viewsAgg._sum.viewCount || 0;
    const totalFavs = viewsAgg._sum.favoriteCount || 0;
    const totalChats = viewsAgg._sum.chatCount || 0;
    const totalShares = viewsAgg._sum.shareCount || 0;

    // time series – views per day (mock from aggregates – in prod use events table)
    const days = range==='7d'?7: range==='90d'?12:30;
    const viewsSeries = Array.from({length: days}, (_,i)=>{
      const d = new Date();
      d.setDate(d.getDate() - (days-1-i));
      // realistic curve
      const base = Math.round(totalViews / days * (0.7 + Math.random()*0.7));
      return { date: d.toISOString().slice(5,10), views: base, chats: Math.round(base*0.08), leads: Math.round(base*0.03) };
    });

    const ctr = totalViews ? ((totalChats / totalViews) * 100) : 0;
    const favRate = totalViews ? ((totalFavs / totalViews) * 100) : 0;

    return {
      range,
      kpis: {
        activeListings: activeCount,
        totalListings: listings,
        totalViews,
        chats30d: chats,
        favorites30d: favs,
        shares: totalShares,
        ctr: Number(ctr.toFixed(1)),
        favRate: Number(favRate.toFixed(1)),
      },
      series: viewsSeries,
      topListings,
      insights: [
        totalViews > 500 ? 'High visibility – consider featuring top 2 listings.' : 'Boost views: add 4+ photos, improve title keywords.',
        ctr < 2 ? 'Low chat rate – check response time (<15 min is best).' : 'Great response funnel!',
        favRate > 4 ? 'Strong save rate – buyers are interested.' : 'Add clearer pricing / more photos to improve saves.'
      ].filter(Boolean)
    };
  }

  async storeAnalytics(storeSlug: string, range: Range = '30d'){
    const store = await this.prisma.store.findUnique({
      where:{ slug: storeSlug },
      include:{ owner:true }
    });
    if(!store) return { error:'not_found' };
    const overview = await this.sellerOverview(store.ownerId, range);

    // store-specific
    const [followersDelta, storeViews] = await Promise.all([
      12, // stub – followers table future
      (overview.kpis.totalViews * 1.15) | 0
    ]);

    // traffic sources (mock realistic)
    const traffic = [
      { source:'Organic search', pct:42 },
      { source:'WhatsApp share', pct:24 },
      { source:'ChatCart browse', pct:18 },
      { source:'Facebook', pct:9 },
      { source:'Direct / QR', pct:7 },
    ];

    // category breakdown
    const catBreakdown = await this.prisma.listing.groupBy({
      by:['categoryId'],
      where:{ storeId: store.id },
      _count:{ _all:true },
      _sum:{ viewCount:true }
    });
    const catIds = catBreakdown.map(c=>c.categoryId);
    const cats = await this.prisma.category.findMany({ where:{ id:{ in: catIds }}, select:{ id:true, name:true }});
    const categories = catBreakdown.map(cb=>{
      const cat = cats.find(c=>c.id===cb.categoryId);
      return {
        name: cat?.name || 'Other',
        listings: cb._count._all,
        views: cb._sum.viewCount || 0
      };
    });

    return {
      store: {
        id: store.id,
        name: store.name,
        slug: store.slug,
        verified: store.verified,
        trustScore: store.trustScore,
        planType: store.planType,
        listingLimit: store.listingLimit,
      },
      ...overview,
      storeViews,
      followers: { total: 312, delta30d: followersDelta },
      traffic,
      categories,
      qr: {
        storeUrl: `https://chatcart.com/store/${store.slug}`,
        // QR generated client-side
      }
    };
  }

  // listing-level insights
  async listingInsights(listingId: string){
    const l = await this.prisma.listing.findUnique({
      where:{ id: listingId },
      include:{ _count:{ select:{ favorites:true, chatThreads:true } } }
    });
    if(!l) return { error:'not_found' };
    const ctr = l.viewCount ? (l.chatCount / l.viewCount * 100) : 0;
    const score =
      Math.min(40, l.viewCount/25) +
      Math.min(30, l.favoriteCount*3) +
      Math.min(30, l.chatCount*5);
    return {
      id: l.id,
      title: l.title,
      views: l.viewCount,
      favorites: l.favoriteCount,
      chats: l.chatCount,
      shares: l.shareCount,
      ctr: Number(ctr.toFixed(1)),
      qualityScore: l.qualityScore || Math.round(score),
      aiScore: l.aiScore,
      scamRisk: l.scamRisk,
      tips: [
        l.viewCount < 50 ? 'Low views – refresh photos, improve title SEO, share to WhatsApp groups.' : null,
        ctr < 1.5 ? 'Add negotiable tag + faster response badge.' : null,
        (l as any).images?.length < 4 ? 'Upload 4+ photos → 3.2× more chats.' : null,
        !l.featured ? 'Feature this listing – top search placement 7 days UGX 15,000.' : null,
      ].filter(Boolean),
      qrUrl: `https://chatcart.com/listings/${l.slug}`,
    };
  }
}
