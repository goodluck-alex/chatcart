import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import slugify from 'slugify';

@Injectable()
export class ListingsService {
  constructor(private prisma: PrismaService) {}

  async search(q: any) {
    const { query, category, city, minPrice, maxPrice, condition, page = 1, limit = 24 } = q;
    const where: any = { status: 'ACTIVE' };
    if (category) where.category = { slug: category };
    if (city) where.city = { contains: city, mode: 'insensitive' };
    if (minPrice || maxPrice) where.price = {};
    if (minPrice) where.price.gte = Number(minPrice);
    if (maxPrice) where.price.lte = Number(maxPrice);
    if (condition) where.condition = condition;
    if (query) {
      where.OR = [
        { title: { contains: query, mode: 'insensitive' } },
        { description: { contains: query, mode: 'insensitive' } },
        { tags: { has: query.toLowerCase() } },
      ];
    }
    const [items, total] = await Promise.all([
      this.prisma.listing.findMany({
        where,
        include: { images: { take: 1 }, category: true, store: { select: { name: true, slug: true, verified: true } } },
        orderBy: [{ featured: 'desc' }, { createdAt: 'desc' }],
        skip: (Number(page)-1)*Number(limit),
        take: Number(limit),
      }),
      this.prisma.listing.count({ where })
    ]);
    return { items, total, page: Number(page), pages: Math.ceil(total/Number(limit)) };
  }

  async findBySlug(slug: string) {
    // slug may be "toyota-premio-mbarara-abc123" – extract id if present
    const listing = await this.prisma.listing.findFirst({
      where: { slug: { contains: slug.split('-').slice(0,3).join('-') } },
      include: {
        images: true,
        category: true,
        seller: { select: { id: true, name: true, phoneVerified: true, city: true, whatsapp: true } },
        store: true,
      }
    });
    if (listing) {
      await this.prisma.listing.update({ where: { id: listing.id }, data: { viewCount: { increment: 1 } }});
    }
    return listing;
  }

  async create(dto: any, sellerId: string) {
    const slug = slugify(dto.title, { lower: true, strict: true }).slice(0,60);
    const expiresAt = new Date(Date.now() + 30*24*3600*1000);
    return this.prisma.listing.create({
      data: {
        title: dto.title,
        slug,
        description: dto.description,
        categoryId: dto.categoryId,
        sellerId,
        storeId: dto.storeId || null,
        price: dto.price,
        currency: dto.currency || 'UGX',
        negotiable: dto.negotiable ?? true,
        condition: dto.condition,
        city: dto.city,
        district: dto.district,
        country: dto.country || 'UG',
        lat: dto.lat,
        lng: dto.lng,
        attributes: dto.attributes || {},
        tags: dto.tags || [],
        status: 'ACTIVE',
        expiresAt,
        images: dto.images ? { create: dto.images } : undefined
      }
    });
  }

  async feature(id: string, days = 7) {
    return this.prisma.listing.update({
      where: { id },
      data: { featured: true, featuredUntil: new Date(Date.now()+days*86400000) }
    });
  }
}
