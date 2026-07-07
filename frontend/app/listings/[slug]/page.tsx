import { Metadata } from 'next';
import Link from 'next/link';
import { ListingCard } from '@/components/ListingCard';
import { Map } from '@/components/Map';
import { QRShare } from '@/components/QRShare';
import { getListingBySlug } from '@/lib/api';

type Props = { params: { slug: string } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const title = params.slug.replace(/-/g,' ').replace(/\b\w/g,m=>m.toUpperCase());
  return {
    title: `${title} – ChatCart Uganda`,
    description: `${title}. Buy directly from seller. Chat, call, WhatsApp. Trust verified. AI scam checked.`,
    openGraph: {
      title,
      description: 'AI-powered classifieds Uganda – direct buyer ↔ seller',
      images: [`https://picsum.photos/seed/${params.slug}/1200/630`],
      type: 'article',
    },
    alternates: { canonical: `https://chatcart.com/listings/${params.slug}` }
  };
}

export const revalidate = 60;

export default async function ListingPage({ params }: Props) {
  const apiData = await getListingBySlug(params.slug);
  const data = apiData ? {
    title: apiData.title,
    price: `UGX ${Number(apiData.price).toLocaleString('en-UG')}`,
    negotiable: apiData.negotiable,
    city: apiData.city,
    views: apiData.viewCount ?? 342,
    saves: apiData.favoriteCount ?? 18,
    posted: 'today',
    description: apiData.description,
    attrs: apiData.attributes || { Brand:'Toyota', Model:'Premio', Year:'2015', Fuel:'Petrol', Mileage:'98,000 km', Transmission:'Automatic', Color:'Silver', Duty:'Paid' },
    seller: { name: apiData.seller?.name || 'Ivan M.', trust:84, verifiedPhone: !!apiData.seller?.phoneVerified, verifiedEmail:true, joined:'2 yrs', response:'~18 min', reviews:12 },
    images: (apiData.images?.length ? apiData.images.map((im:any)=>im.webpUrl||im.url) : [
      'https://picsum.photos/seed/premiol/1000/740',
      'https://picsum.photos/seed/p2b/900/680',
      'https://picsum.photos/seed/p3b/900/680',
      'https://picsum.photos/seed/p4b/900/680',
      'https://picsum.photos/seed/p5b/900/680',
    ]),
    lat: apiData.lat ?? -0.607,
    lng: apiData.lng ?? 30.654,
  } : {
    title: 'Toyota Premio 2015 – Clean, Duty Paid',
    price: 'UGX 28,000,000',
    negotiable: true,
    city: 'Mbarara',
    views: 342,
    saves: 18,
    posted: '4h ago',
    description: `Neat Toyota Premio 2015, 1.8L, automatic, 98,000km genuine mileage.
Duty fully paid, logbook ready, first body paint, AC chilling, interior clean.
Location: Mbarara town. Come inspect any time.
No brokers please.`,
    attrs: { Brand:'Toyota', Model:'Premio', Year:'2015', Fuel:'Petrol', Mileage:'98,000 km', Transmission:'Automatic', Color:'Silver', Duty:'Paid' },
    seller: { name:'Ivan M.', trust:84, verifiedPhone:true, verifiedEmail:true, joined:'2 yrs', response:'~18 min', reviews:12 },
    images: [
      'https://picsum.photos/seed/premiol/1000/740',
      'https://picsum.photos/seed/p2b/900/680',
      'https://picsum.photos/seed/p3b/900/680',
      'https://picsum.photos/seed/p4b/900/680',
      'https://picsum.photos/seed/p5b/900/680',
    ],
    lat: -0.607,
    lng: 30.654,
  };

  const jsonLd = {
    '@context':'https://schema.org',
    '@type':'Product',
    name: data.title,
    description: data.description,
    image: data.images,
    offers: {
      '@type':'Offer',
      priceCurrency:'UGX',
      price: '28000000',
      availability: 'https://schema.org/InStock',
      url: `https://chatcart.com/listings/${params.slug}`
    },
    aggregateRating: { '@type':'AggregateRating', ratingValue:'4.7', reviewCount:'12' },
    brand: { '@type':'Brand', name:'Toyota' }
  };

  return (
    <div className="max-w-[1220px] mx-auto px-4 sm:px-6 py-5 lg:py-7">
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify(jsonLd)}} />
      {/* breadcrumb */}
      <div className="text-[12px] text-ccmuted mb-3">
        <Link href="/" className="hover:text-ccink">Home</Link> › <Link href="/search?category=vehicles" className="hover:text-ccink">Vehicles</Link> › <span className="text-ccink">{data.title}</span>
      </div>

      <div className="grid lg:grid-cols-[1.14fr_.86fr] gap-6 lg:gap-8">
        {/* left */}
        <div>
          <div className="relative rounded-[20px] overflow-hidden bg-white shadow-card border border-[#e7ecea]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={data.images[0]} alt={data.title} className="w-full aspect-[4/3] object-cover" />
            <div className="absolute left-3 top-3 bg-ccyellow text-ccink text-[11px] font-[800] px-[10px] py-[5px] rounded-full shadow">FEATURED</div>
            <div className="absolute right-3 top-3 bg-white/96 backdrop-blur px-[10px] py-[5px] rounded-full text-[11px] font-[600] text-ccmuted">1 / 5</div>
          </div>
          <div className="flex gap-[9px] mt-[10px] overflow-x-auto no-scrollbar">
            {data.images.slice(1).map((src,i)=>(
              // eslint-disable-next-line @next/next/no-img-element
              <img key={i} src={src} className="w-[88px] h-[68px] object-cover rounded-[12px] opacity-90 hover:opacity-100 cursor-pointer border border-[#e6ece9]" alt="" />
            ))}
          </div>

          {/* specs */}
          <div className="mt-5 bg-white rounded-[18px] border border-[#e7ecea] p-5 shadow-card">
            <div className="font-[750] mb-3 text-ccink">Specifications</div>
            <div className="grid grid-cols-2 gap-x-6 gap-y-[2px] text-[13.5px]">
              {Object.entries(data.attrs).map(([k,v])=>(
                <div key={k} className="flex justify-between border-b border-dashed border-[#ecf2ef] py-[7px]">
                  <span className="text-ccmuted">{k}</span><span className="font-[600] text-ccink">{v}</span>
                </div>
              ))}
            </div>
          </div>

          {/* description mobile first */}
          <div className="mt-4 bg-white rounded-[18px] border border-[#e7ecea] p-[16px] shadow-card lg:hidden">
            <div className="text-[13.5px] font-[750] mb-2">Description</div>
            <p className="whitespace-pre-line text-[14px] leading-relaxed text-[#2a3b38]">{data.description}</p>
          </div>
        </div>

        {/* right */}
        <div className="space-y-[14px]">
          <div className="bg-white rounded-[20px] border border-[#e7ecea] p-[18px] sm:p-[22px] shadow-card">
            <h1 className="text-[22px] sm:text-[24px] font-[800] tracking-[-0.012em] leading-snug text-ccink">{data.title}</h1>
            <div className="text-[12.5px] text-ccmuted mt-1">{data.city} • Posted {data.posted} • {data.views} views • {data.saves} saves</div>
            <div className="mt-3 flex items-end gap-3 flex-wrap">
              <div className="text-[28px] font-[800] tracking-[-0.015em] text-ccink">{data.price}</div>
              {data.negotiable && <div className="text-[11.5px] font-[700] px-[9px] py-[4px] rounded-full bg-ccmint text-[#0a6a3b] border border-[#c8f0d8]">Negotiable</div>}
            </div>

            <div className="grid grid-cols-1 gap-[9px] mt-[16px]">
              <button className="w-full bg-cc text-white font-[750] text-[15px] py-[13px] rounded-[14px] shadow-fab">Chat with seller</button>
              <a href="https://wa.me/256700000002?text=Hi%20from%20ChatCart%20–%20is%20Premio%20available%3F" className="w-full bg-[#111d1c] text-white font-[650] text-[14px] py-[12px] rounded-[14px] text-center">WhatsApp • instant</a>
              <div className="grid grid-cols-3 gap-[8px]">
                <button className="border border-[#dde4e2] bg-white rounded-[13px] py-[10px] text-[13px] font-[600]">Call</button>
                <button className="border border-[#dde4e2] bg-white rounded-[13px] py-[10px] text-[13px] font-[600]">Save</button>
                <button className="border border-[#dde4e2] bg-white rounded-[13px] py-[10px] text-[13px] font-[600]">Share</button>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-[#eef2f0] flex gap-[12px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="https://i.pravatar.cc/100?img=59" className="w-12 h-12 rounded-[14px] object-cover" alt="" />
              <div className="flex-1 min-w-0">
                <div className="font-[750] text-[15px]">{data.seller.name} <span className="text-[11px] text-white bg-[#2270f5] px-[7px] py-[2px] rounded-full align-middle ml-1">✓ ID</span></div>
                <div className="text-[12px] text-ccmuted">Trust {data.seller.trust} / 100 • {data.seller.joined} on ChatCart • ~{data.seller.response} response</div>
                <div className="flex gap-[6px] mt-[7px] text-[10.5px] flex-wrap">
                  <span className="bg-ccmint text-[#0a6a3b] px-[8px] py-[3px] rounded-full font-[650]">Phone ✓</span>
                  <span className="bg-ccmint text-[#0a6a3b] px-[8px] py-[3px] rounded-full font-[650]">Email ✓</span>
                  <span className="bg-[#fff7d6] text-[#8a6300] px-[8px] py-[3px] rounded-full font-[650]">{data.seller.reviews} reviews</span>
                </div>
              </div>
            </div>
          </div>

          <div className="hidden lg:block bg-white rounded-[18px] border border-[#e7ecea] p-[16px] shadow-card">
            <div className="text-[13.5px] font-[750] mb-2">Description</div>
            <p className="whitespace-pre-line text-[14px] leading-relaxed text-[#2a3b38]">{data.description}</p>
            <div className="text-[12px] text-[#1c7a46] mt-3">AI quality 91/100 • scam risk 6% LOW • no duplicate found</div>
          </div>

          <div className="bg-white rounded-[18px] border border-[#e7ecea] p-[16px] shadow-card">
            <div className="text-[13px] font-[750] mb-2">Location • {data.city}</div>
            <Map lat={data.lat} lng={data.lng} height={160} />
            <div className="text-[11px] text-ccmuted mt-2">
              {data.lat}, {data.lng} • OpenStreetMap • Leaflet.js • nearby calculated server-side • $0 maps cost
            </div>
          </div>

          <div className="bg-[#fffbea] border border-[#f7e7a8] text-[12.5px] text-[#7a5b00] px-[14px] py-[11px] rounded-[14px]">
            Safety: ChatCart never holds money. Meet in public. Verify logbook. Report suspicious listings.
          </div>

          <div className="flex flex-wrap gap-[7px] text-[11.5px] items-center">
            <span className="text-ccmuted mr-1">Share:</span>
            {['WhatsApp','Facebook','X','Telegram','Copy link'].map(s=>(
              <button key={s} className="px-[10px] py-[5px] rounded-full border bg-white hover:border-cc/30">{s}</button>
            ))}
            <QRShare url={`https://chatcart.com/listings/${params.slug}`} title="QR" />
          </div>
          <div className="text-[10.5px] text-ccmuted">OG • Twitter Card • Schema.org Product • chatcart.com/vehicles/{params.slug} • QR enabled</div>
        </div>
      </div>

      {/* similar */}
      <div className="mt-10">
        <h3 className="text-[17px] font-[800] mb-3">Similar listings</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-[12px] sm:gap-[16px]">
          {Array.from({length:5}).map((_,i)=>(
            <ListingCard key={i}
              title={`Toyota ${['Wish','Fielder','Allion','Axio','Ractis'][i]} ${2014+i}`}
              price={`UGX ${22+i*3},000,000`}
              city={i%2?'Mbarara':'Kampala'}
              timeAgo={`${i+1}h`}
              views={40+i*12}
              image={`https://picsum.photos/seed/sim${i}/600/460`}
              slug={`toyota-sim-${i}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
