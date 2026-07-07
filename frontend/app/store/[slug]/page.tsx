import { ListingCard } from '@/components/ListingCard';
import type { Metadata } from 'next';

export async function generateMetadata({ params }: { params: { slug: string }}): Promise<Metadata> {
  const name = params.slug.replace(/-/g,' ').replace(/\b\w/g, m=>m.toUpperCase());
  return {
    title: `${name} – Official Store | ChatCart`,
    description: `${name} – verified business store on ChatCart Uganda. Browse all listings, chat direct.`,
    openGraph: {
      title: name,
      description: 'Verified business store – ChatCart',
      url: `https://chatcart.com/store/${params.slug}`,
      type: 'profile'
    },
    alternates: { canonical: `https://chatcart.com/store/${params.slug}` }
  };
}

export default function StorePage({ params }: { params: { slug: string }}) {
  return (
    <div>
      {/* cover */}
      <div className="bg-ccdark">
        <div className="max-w-[1220px] mx-auto px-4 sm:px-6 py-7 sm:py-9 text-white">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-[18px] bg-white text-ccdark font-[800] text-[26px] flex items-center justify-center shadow">G</div>
            <div className="flex-1 min-w-0">
              <h1 className="text-[22px] sm:text-[26px] font-[800] tracking-[-0.012em]">Goodlex Electronics <span className="align-middle text-[11px] bg-[#1a73e8] px-[9px] py-[3px] rounded-full ml-2 font-[700]">✓ Verified Business</span></h1>
              <p className="text-white/80 text-[13.5px] max-w-2xl mt-1">Trusted electronics dealer in Kampala. Phones, laptops, accessories. 2-year warranty.</p>
              <div className="text-[12px] text-white/60 mt-[6px]">Trust Score 92 • 147 listings • 312 followers • Joined 2022 • chatcart.com/store/{params.slug}</div>
            </div>
            <div className="hidden sm:flex gap-2">
              <button className="bg-cc text-white text-[13px] font-[700] px-4 py-[9px] rounded-[12px]">Follow</button>
              <button className="bg-white/10 border border-white/20 text-white text-[13px] font-[600] px-4 py-[9px] rounded-[12px]">Message</button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1220px] mx-auto px-4 sm:px-6 py-6 grid lg:grid-cols-[280px_1fr] gap-6">
        <aside className="space-y-[14px] lg:sticky lg:top-[84px] self-start">
          <div className="bg-white rounded-[18px] border border-[#e6ece9] p-4 shadow-card text-[13.5px]">
            <div className="font-[750] mb-2 text-ccink">Contact</div>
            <div className="space-y-[6px] text-[#334340]">
              <div>📞 +256 700 000 002</div>
              <div className="text-cc font-[600]">💬 WhatsApp Business</div>
              <div>✉️ store@goodlex.ug</div>
              <div>🌐 goodlex.ug</div>
            </div>
            <div className="mt-3 text-[11.5px] text-ccmuted">Kampala, Uganda<br/>Mon–Sat 8am–7pm</div>
          </div>
          <div className="bg-white rounded-[18px] border border-[#e6ecea] p-4 shadow-card">
            <button className="w-full bg-cc text-white font-[700] text-[13.5px] py-[11px] rounded-[13px]">Follow Store</button>
            <button className="w-full mt-2 border border-[#dde4e2] text-[13px] font-[600] py-[10px] rounded-[13px]">Message Store</button>
            <div className="text-[11px] text-ccmuted mt-3">Business • Premium Verification • Store analytics included</div>
          </div>
          <div className="sm:hidden flex gap-2">
            <button className="flex-1 bg-cc text-white font-[700] text-[13.5px] py-[11px] rounded-[13px]">Follow</button>
            <button className="flex-1 border bg-white font-[600] text-[13.5px] py-[11px] rounded-[13px]">Message</button>
          </div>
        </aside>

        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-[800] text-[17px] text-ccink">Active listings (147)</h2>
            <select className="text-[12.5px] border border-[#dde4e2] rounded-[10px] px-3 py-[7px] bg-white">
              <option>Newest</option><option>Price low</option><option>Price high</option><option>Popular</option>
            </select>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-[12px] sm:gap-[16px]">
            {Array.from({length:12}).map((_,i)=>(
              <ListingCard
                key={i}
                title={['iPhone 14 Pro 256GB','MacBook Pro M2 512GB','Samsung S23 Ultra','iPad Air M1','AirPods Pro 2','PlayStation 5'][i%6]}
                price={`UGX ${(24+i*3).toLocaleString()}0,000`}
                city="Kampala"
                timeAgo={`${[ '20m','1h','2h','5h'][i%4]}`}
                views={80+i*17}
                image={`https://picsum.photos/seed/storev2${i}/600/460`}
                slug={`store-item-${i}`}
                store="Goodlex Electronics"
                verified
              />
            ))}
          </div>
          <div className="flex justify-center mt-7">
            <button className="text-[13px] font-[600] px-5 py-[11px] rounded-[14px] border border-[#dde4e2] bg-white">Load more</button>
          </div>
        </div>
      </div>

      {/* JSON-LD Store */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{__html: JSON.stringify({
        '@context':'https://schema.org',
        '@type':'LocalBusiness',
        name:'Goodlex Electronics',
        url:`https://chatcart.com/store/${params.slug}`,
        telephone:'+256700000002',
        address:{ '@type':'PostalAddress', addressLocality:'Kampala', addressCountry:'UG' },
        aggregateRating:{ '@type':'AggregateRating', ratingValue:'4.7', reviewCount:'124' }
      })}} />
    </div>
  );
}
