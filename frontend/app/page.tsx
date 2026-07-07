import Link from 'next/link';
import { ListingCard } from '@/components/ListingCard';
import { CategoryRail } from '@/components/CategoryRail';
import { FilterChips } from '@/components/FilterChips';
import { getFeaturedListings, api } from '@/lib/api';
import { Suspense } from 'react';
import { SkeletonGrid } from '@/components/SkeletonCard';

export const revalidate = 60; // ISR – SEO friendly

const fallback = [
  { id:'1', title:'Toyota Premio 2015 – Clean, Duty Paid', price:'UGX 28,000,000', city:'Mbarara', timeAgo:'4h', views:342, image:'https://picsum.photos/seed/ccv1/600/460', featured:true, slug:'toyota-premio-mbarara' },
  { id:'2', title:'iPhone 14 Pro 256GB – Boxed, 100% BH', price:'UGX 3,200,000', city:'Kampala', timeAgo:'2h', views:510, image:'https://picsum.photos/seed/ccv2/600/460', featured:true, store:'Goodlex Electronics', verified:true, slug:'iphone-14-pro-kampala' },
  { id:'3', title:'2 Bedroom Apartment Ntinda – Bills incl.', price:'UGX 1,200,000 /mo', city:'Kampala', timeAgo:'1h', views:201, image:'https://picsum.photos/seed/ccv3/600/460', slug:'2-bedroom-ntinda-kampala' },
  { id:'4', title:'Toyota Harrier 2018 Hybrid – Pearl', price:'UGX 95,000,000', city:'Kampala', timeAgo:'6h', views:120, image:'https://picsum.photos/seed/ccv4/600/460', store:'Mbarara Motors', verified:true, slug:'toyota-harrier-kampala' },
  { id:'5', title:'Samsung S23 Ultra 512GB – Dual SIM', price:'UGX 3,850,000', city:'Kampala', timeAgo:'30m', views:88, image:'https://picsum.photos/seed/ccv5/600/460', slug:'samsung-s23-ultra-kampala' },
  { id:'6', title:'Land 50x100ft – Mukono Seeta, titled', price:'UGX 45,000,000', city:'Mukono', timeAgo:'9h', views:64, image:'https://picsum.photos/seed/ccv6/600/460', slug:'land-mukono-seeta' },
  { id:'7', title:'MacBook Pro M2 16GB / 512GB – 2023', price:'UGX 5,400,000', city:'Kampala', timeAgo:'5h', views:77, image:'https://picsum.photos/seed/ccv7/600/460', store:'Goodlex Electronics', verified:true, slug:'macbook-pro-m2-kampala' },
  { id:'8', title:'Bajaj Boxer 150 – 2024, low mileage', price:'UGX 4,300,000', city:'Jinja', timeAgo:'12h', views:41, image:'https://picsum.photos/seed/ccv8/600/460', slug:'bajaj-boxer-jinja' },
  { id:'9', title:'3BR House Bugolobi – Furnished rent', price:'UGX 2,800,000 /mo', city:'Kampala', timeAgo:'3h', views:53, image:'https://picsum.photos/seed/ccv9/600/460', slug:'3br-bugolobi-kampala' },
  { id:'10', title:'Canon EOS R6 – Lens kit + bag', price:'UGX 6,700,000', city:'Kampala', timeAgo:'7h', views:29, image:'https://picsum.photos/seed/ccv10/600/460', slug:'canon-eos-r6-kampala' },
];

function normalize(apiItem:any, i:number){
  return {
    id: apiItem.id ?? String(i),
    title: apiItem.title,
    price: `UGX ${Number(apiItem.price).toLocaleString('en-UG')}`,
    city: apiItem.city ?? 'Kampala',
    timeAgo: 'now',
    views: apiItem.viewCount ?? 0,
    image: apiItem.images?.[0]?.webpUrl || apiItem.images?.[0]?.url || `https://picsum.photos/seed/cc${i}/600/460`,
    slug: apiItem.slug ?? `listing-${apiItem.id}`,
    featured: !!apiItem.featured,
    store: apiItem.store?.name,
    verified: !!apiItem.store?.verified,
  };
}

async function ListingsGrid(){
  let items = await getFeaturedListings();
  if(!items){
    try {
      const res = await api.listings({ limit: 20, page:1 });
      items = res.items;
    } catch {}
  }
  const data = items && items.length ? items.map(normalize) : fallback;
  return (
    <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-[12px] sm:gap-[16px]">
      {data.map((l:any) => <ListingCard key={l.id} {...l} />)}
    </div>
  );
}

export default async function Home({ searchParams }: { searchParams?: { q?: string }}) {
  const q = searchParams?.q;
  return (
    <div className="max-w-[1220px] mx-auto px-4 sm:px-6 pb-10">
      {/* category rail */}
      <div className="pt-5 sm:pt-7">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-[13px] font-[700] tracking-wide text-ccmuted uppercase">Browse categories</h2>
          <Link href="/search" className="text-[12px] font-[700] text-cc">All 18 →</Link>
        </div>
        <CategoryRail />
      </div>

      {/* filter chips */}
      <div className="mt-4">
        <FilterChips />
      </div>

      {/* AI banner */}
      <div className="mt-[22px] bg-gradient-to-r from-ccmint via-white to-white border border-[#d7f2e2] rounded-[22px] px-[16px] sm:px-[22px] py-[15px] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-[13px] bg-cc text-white flex items-center justify-center font-[800]">AI</div>
          <div>
            <div className="font-[800] text-[15px] text-ccink">AI Listing Assistant is live</div>
            <div className="text-[12.5px] text-ccmuted">Photo → title, description, price, category • scam & duplicate guard</div>
          </div>
        </div>
        <Link href="/post" className="text-[12.5px] font-[700] bg-ccink text-white px-[15px] py-[9px] rounded-[12px] whitespace-nowrap">Try free →</Link>
      </div>

      {/* grid header */}
      <div className="mt-[22px] flex items-baseline justify-between">
        <h3 className="text-[18px] sm:text-[20px] font-[800] tracking-[-0.01em] text-ccink">
          {q ? `Search: ${q}` : 'Recommended for you'}
        </h3>
        <div className="text-[12px] text-ccmuted hidden sm:block">Kampala • SSR + ISR 60s</div>
      </div>

      <Suspense fallback={<div className="mt-3"><SkeletonGrid count={10} /></div>}>
        {/* @ts-expect-error Async Server Component */}
        <ListingsGrid />
      </Suspense>

      <div className="flex justify-center mt-7">
        <Link href="/search" className="text-[13px] font-[600] px-5 py-[11px] rounded-[14px] border border-[#dde4e2] bg-white hover:border-cc/40">
          Load more • infinite scroll →
        </Link>
      </div>

      {/* stores */}
      <div className="mt-11">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-[18px] font-[800] text-ccink">Verified Business Stores</h3>
          <Link href="/stores" className="text-[12.5px] font-[700] text-cc">Open your store →</Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-[14px]">
          {[
            {name:'Goodlex Electronics', t:92, l:147, v:true, c:'Phones • Laptops', slug:'goodlex-electronics'},
            {name:'Mbarara Motors Ltd', t:88, l:34, v:true, c:'Vehicles • Spares', slug:'mbarara-motors'},
            {name:'Ntinda Property Hub', t:81, l:22, v:false, c:'Rentals • Sales', slug:'ntinda-property'},
          ].map(s=>(
            <Link key={s.slug} href={`/store/${s.slug}`} className="cc-card-v2 p-[15px] flex gap-[12px] items-start">
              <div className="w-[52px] h-[52px] rounded-[14px] bg-ccmint flex items-center justify-center font-[800] text-ccink text-[18px]">{s.name[0]}</div>
              <div className="flex-1 min-w-0">
                <div className="font-[750] text-[15px] truncate">{s.name} {s.v && <span className="text-[10px] bg-[#e7f0ff] text-[#1a5fff] px-[7px] py-[2px] rounded-full ml-1 font-[700]">✓ Verified</span>}</div>
                <div className="text-[12px] text-ccmuted">{s.c}</div>
                <div className="text-[11.5px] text-ccmuted mt-[4px]">Trust {s.t} • {s.l} listings</div>
              </div>
              <div className="text-[11px] font-[700] text-cc">Open →</div>
            </Link>
          ))}
        </div>
      </div>

      {/* trust strip */}
      <div className="mt-12 grid md:grid-cols-3 gap-[14px] text-[13px]">
        <div className="cc-card-v2 p-4">
          <div className="font-[750] mb-1">Trust & Safety</div>
          Phone + Email verify • Business badge • Trust Score 0-100 • AI scam detect
        </div>
        <div className="cc-card-v2 p-4">
          <div className="font-[750] mb-1">Built-in Chat</div>
          Real-time Socket.IO • images • voice notes • read receipts • FCM push
        </div>
        <div className="cc-card-v2 p-4 bg-gradient-to-br from-[#eafff4] to-white border-[#cdecd8]">
          <div className="font-[750] mb-1">Revenue – no commission</div>
          Featured • Store subs • Packages • Sponsored • Native ads
        </div>
      </div>
    </div>
  );
}
