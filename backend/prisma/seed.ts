import { PrismaClient, StorePlanType } from '@prisma/client';
import * as bcrypt from 'bcrypt';
const prisma = new PrismaClient();

const categories = [
  { name: 'Electronics', slug: 'electronics', icon: '💻', sortOrder: 1, filterSchema: { brand: 'string', condition: 'enum', warranty: 'boolean' }},
  { name: 'Mobile Phones', slug: 'mobile-phones', icon: '📱', sortOrder: 2 },
  { name: 'Computers', slug: 'computers', icon: '🖥️', sortOrder: 3 },
  { name: 'Fashion', slug: 'fashion', icon: '👗', sortOrder: 4 },
  { name: 'Home & Furniture', slug: 'home-furniture', icon: '🛋️', sortOrder: 5 },
  { name: 'Property', slug: 'property', icon: '🏠', sortOrder: 6, filterSchema: { bedrooms: 'number', bathrooms: 'number', sizeSqm: 'number', furnished: 'boolean', type: ['rent','sale']} },
  { name: 'Vehicles', slug: 'vehicles', icon: '🚗', sortOrder: 7, filterSchema: { brand: 'string', model: 'string', year: 'number', fuel: ['petrol','diesel','hybrid','electric'], mileage: 'number', transmission: ['manual','auto'] } },
  { name: 'Agriculture', slug: 'agriculture', icon: '🌾', sortOrder: 8 },
  { name: 'Livestock', slug: 'livestock', icon: '🐄', sortOrder: 9 },
  { name: 'Jobs', slug: 'jobs', icon: '💼', sortOrder: 10 },
  { name: 'Professional Services', slug: 'professional-services', icon: '🛠️', sortOrder: 11 },
  { name: 'Accommodation', slug: 'accommodation', icon: '🏨', sortOrder: 12 },
  { name: 'Machinery', slug: 'machinery', icon: '🚜', sortOrder: 13 },
  { name: 'Events', slug: 'events', icon: '🎉', sortOrder: 14 },
  { name: 'Community', slug: 'community', icon: '👥', sortOrder: 15 },
  { name: 'Business Opportunities', slug: 'business-opportunities', icon: '📈', sortOrder: 16 },
  { name: 'Free Items', slug: 'free-items', icon: '🎁', sortOrder: 17 },
  { name: 'Lost & Found', slug: 'lost-found', icon: '🔍', sortOrder: 18 },
];

async function main() {
  console.log('🌱 ChatCart seed...');

  for (const c of categories) {
    await prisma.category.upsert({
      where: { slug: c.slug },
      update: {},
      create: {
        name: c.name,
        slug: c.slug,
        icon: c.icon,
        sortOrder: c.sortOrder,
        filterSchema: c.filterSchema || {},
        description: `${c.name} listings on ChatCart`,
      },
    });
  }
  console.log(`✓ ${categories.length} categories`);

  const passwordHash = await bcrypt.hash('password123', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@chatcart.com' },
    update: {},
    create: {
      email: 'admin@chatcart.com',
      phone: '+256700000001',
      phoneVerified: true,
      emailVerified: true,
      name: 'ChatCart Admin',
      passwordHash,
      role: 'ADMIN',
      city: 'Kampala',
      district: 'Kampala',
      country: 'UG',
    },
  });

  const seller = await prisma.user.upsert({
    where: { email: 'seller@chatcart.com' },
    update: {},
    create: {
      email: 'seller@chatcart.com',
      phone: '+256700000002',
      phoneVerified: true,
      emailVerified: true,
      name: 'Goodlex Seller',
      passwordHash,
      city: 'Kampala',
      district: 'Kampala',
      country: 'UG',
      whatsapp: '+256700000002',
    },
  });

  await prisma.trustScore.upsert({
    where: { userId: seller.id },
    update: { score: 87, verifiedPhone: true, verifiedEmail: true },
    create: { userId: seller.id, score: 87, verifiedPhone: true, verifiedEmail: true, avgRating: 4.7, reviewsCount: 12 },
  });

  const store = await prisma.store.upsert({
    where: { slug: 'goodlex-electronics' },
    update: {},
    create: {
      ownerId: seller.id,
      name: 'Goodlex Electronics',
      slug: 'goodlex-electronics',
      description: 'Trusted electronics dealer in Kampala. Phones, laptops, accessories. 2-year warranty.',
      phone: '+256700000002',
      whatsapp: '+256700000002',
      email: 'store@goodlex.ug',
      city: 'Kampala',
      district: 'Kampala',
      country: 'UG',
      verified: true,
      verifiedAt: new Date(),
      planType: 'BUSINESS',
      listingLimit: 500,
      trustScore: 92,
    },
  });

  const vehiclesCat = await prisma.category.findUnique({ where: { slug: 'vehicles' }});
  const phonesCat = await prisma.category.findUnique({ where: { slug: 'mobile-phones' }});
  const propertyCat = await prisma.category.findUnique({ where: { slug: 'property' }});

  if (vehiclesCat) {
    await prisma.listing.createMany({
      data: [
        {
          title: 'Toyota Premio 2015 - Clean, Duty Paid',
          slug: 'toyota-premio-mbarara',
          description: 'Neat Toyota Premio 2015, 1.8L, automatic, 98,000km, duty fully paid, first body, AC chilling. Serious buyers only.',
          categoryId: vehiclesCat.id,
          sellerId: seller.id,
          price: 28000000,
          currency: 'UGX',
          negotiable: true,
          condition: 'GOOD',
          country: 'UG',
          district: 'Mbarara',
          city: 'Mbarara',
          lat: -0.607,
          lng: 30.654,
          status: 'ACTIVE',
          featured: true,
          attributes: { brand: 'Toyota', model: 'Premio', year: 2015, fuel: 'petrol', mileage: 98000, transmission: 'auto', color: 'Silver' },
          tags: ['toyota','premio','mbarara','duty paid'],
          viewCount: 342,
          favoriteCount: 18,
        },
        {
          title: 'Toyota Harrier 2018 Hybrid',
          slug: 'toyota-harrier-kampala',
          description: 'Hybrid Harrier, pearl white, leather seats, low mileage 45k km.',
          categoryId: vehiclesCat.id,
          sellerId: seller.id,
          storeId: store.id,
          price: 95000000,
          currency: 'UGX',
          negotiable: true,
          condition: 'LIKE_NEW',
          country: 'UG',
          district: 'Kampala',
          city: 'Kampala',
          status: 'ACTIVE',
          attributes: { brand: 'Toyota', model: 'Harrier', year: 2018, fuel: 'hybrid', mileage: 45000, transmission: 'auto' },
          tags: ['harrier','hybrid'],
          viewCount: 120,
        },
      ],
      skipDuplicates: true,
    });
  }

  if (phonesCat) {
    await prisma.listing.create({
      data: {
        title: 'iPhone 14 Pro 256GB - Boxed',
        slug: 'iphone-14-pro-kampala',
        description: 'USA version, 100% battery health, boxed with accessories. 6 months shop warranty.',
        categoryId: phonesCat.id,
        sellerId: seller.id,
        storeId: store.id,
        price: 3200000,
        currency: 'UGX',
        negotiable: true,
        condition: 'LIKE_NEW',
        country: 'UG',
        city: 'Kampala',
        district: 'Kampala',
        status: 'ACTIVE',
        featured: true,
        attributes: { brand: 'Apple', model: 'iPhone 14 Pro', storage: '256GB', color: 'Deep Purple' },
        tags: ['iphone','apple','boxed'],
        viewCount: 510,
        favoriteCount: 34,
        images: {
          create: [
            { url: 'https://picsum.photos/seed/iphone1/800/600', thumbUrl: 'https://picsum.photos/seed/iphone1/300/220', sortOrder: 0 },
          ]
        }
      }
    });
  }

  if (propertyCat) {
    await prisma.listing.create({
      data: {
        title: '2 Bedroom Apartment Ntinda – UGX 1.2M',
        slug: '2-bedroom-ntinda-kampala',
        description: 'Modern 2BR in Ntinda, gated, water 24/7, parking, close to tarmac.',
        categoryId: propertyCat.id,
        sellerId: seller.id,
        price: 1200000,
        currency: 'UGX',
        negotiable: false,
        condition: 'GOOD',
        country: 'UG',
        city: 'Kampala',
        district: 'Kampala',
        area: 'Ntinda',
        lat: 0.363,
        lng: 32.618,
        status: 'ACTIVE',
        attributes: { bedrooms: 2, bathrooms: 2, sizeSqm: 85, furnished: false, type: 'rent' },
        tags: ['ntinda','apartment','rent'],
        viewCount: 201,
      }
    });
  }

  console.log('✓ seed complete');
  console.log('Login: admin@chatcart.com / seller@chatcart.com  password: password123');
}

main().catch(e => { console.error(e); process.exit(1); }).finally(()=>prisma.$disconnect());
