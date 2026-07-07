import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { EmailService } from './email.service';
import { FcmService } from './fcm.service';

@Injectable()
export class SavedSearchAlertsService {
  private log = new Logger(SavedSearchAlertsService.name);
  constructor(
    private prisma: PrismaService,
    private email: EmailService,
    private fcm: FcmService,
  ) {}

  // Find new listings matching saved searches in last X minutes
  async run(minutes = 30){
    const since = new Date(Date.now() - minutes*60*1000);
    const searches = await this.prisma.savedSearch.findMany({
      where: { alert: true },
      include: { user: true }
    });
    let alerts = 0;
    let emails = 0;

    for(const s of searches){
      const f = s.filters as any || {};
      const where: any = { status: 'ACTIVE', createdAt: { gte: since } };
      if(f.city) where.city = { contains: f.city, mode: 'insensitive' };
      if(f.category) where.category = { slug: f.category };
      if(f.maxPrice) where.price = { ...(where.price||{}), lte: Number(f.maxPrice) };
      if(f.minPrice) where.price = { ...(where.price||{}), gte: Number(f.minPrice) };
      if(s.query){
        where.OR = [
          { title: { contains: s.query, mode: 'insensitive' } },
          { description: { contains: s.query, mode: 'insensitive' } },
        ];
      }

      const matches = await this.prisma.listing.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: 5,
        select: { id:true, title:true, price:true, currency:true, slug:true, city:true }
      });
      const count = matches.length;
      if(count === 0){
        await this.prisma.savedSearch.update({ where:{id:s.id}, data:{ lastRunAt: new Date() }});
        continue;
      }

      // in-app notification
      await this.prisma.notification.create({
        data: {
          userId: s.userId,
          type: 'SAVED_SEARCH_ALERT',
          title: `${count} new match${count>1?'es':''} for "${s.name || s.query}"`,
          body: `We found ${count} new listing(s) matching your saved search.`,
          data: { savedSearchId: s.id, count, query: s.query }
        }
      });

      // FCM push
      try {
        await this.fcm.sendToUser(
          s.userId,
          `${count} new: ${s.name || s.query}`,
          `${matches[0].title} – UGX ${Number(matches[0].price).toLocaleString()}` + (count>1?` +${count-1} more`:''),
          { type:'saved_search', savedSearchId: s.id }
        );
      } catch {}

      // Email alert – if user has email
      if(s.user.email){
        try {
          const items = matches.map(m=>({
            title: m.title,
            price: `${m.currency || 'UGX'} ${Number(m.price).toLocaleString('en-UG')}`,
            url: `https://chatcart.com/listings/${m.slug}`,
            image: undefined
          }));
          const tpl = this.email.savedSearchAlert(s.user.name || 'there', s.name || s.query, count, items);
          await this.email.send({
            to: s.user.email,
            subject: tpl.subject,
            html: tpl.html,
            text: tpl.text,
            tags: { type: 'saved_search_alert', search_id: s.id }
          });
          emails++;
        } catch(e:any){
          this.log.warn(`email fail ${s.user.email}: ${e?.message}`);
        }
      }

      await this.prisma.savedSearch.update({ where:{id:s.id}, data:{ lastRunAt: new Date() }});
      alerts++;
    }

    this.log.log(`Saved-search run: ${searches.length} searches, ${alerts} alerts, ${emails} emails`);
    return { checked: searches.length, alerts, emails };
  }
}
