'use client';
import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { ListingCard } from '@/components/ListingCard';
import { SkeletonGrid } from '@/components/SkeletonCard';
import { FilterChips } from '@/components/FilterChips';

function Inner(){
  const sp = useSearchParams();
  const q = sp.get('q') || sp.get('query') || '';
  const [loading, setLoading] = useState(false);

  // mock results – in prod fetch /api/search?q=
  const results = Array.from({length:12}).map((_,i)=>({
    title: q ? `${q.split(' ').slice(0,3).join(' ')} – ${2015+i}` : `Toyota Premio ${2014+i} Clean`,
    price: `UGX ${(26+i*2).toLocaleString()},000,000`,
    city: i%3===0 ? 'Mbarara' : 'Kampala',
    timeAgo: `${[ '15m','1h','2h','4h','6h','9h'][i%6]}`,
    views: 40+i*23,
    image: `https://picsum.photos/seed/srch${i}/600/460`,
    slug: `search-result-${i}`,
    featured: i===0,
    store: i%4===1 ? 'Goodlex Electronics' : undefined,
    verified: i%4===1
  }));

  return (
    <div className="max-w-[1220px] mx-auto px-4 sm:px-6 py-5">
      <div className="flex flex-wrap items-baseline gap-2 justify-between">
        <h1 className="text-[20px] font-[800] text-ccink">
          {q ? `Results for “${q}”` : 'All listings'}
        </h1>
        <div className="text-[12px] text-ccmuted">{results.length} found • sorted by relevance</div>
      </div>

      {q && (
        <div className="mt-2 text-[12.5px] bg-ccmint border border-[#cfead8] text-[#12633a] px-3 py-[8px] rounded-[12px] inline-block">
          AI parsed: <b>brand=Toyota</b> • <b>model=Premio</b> • <b>maxPrice=UGX 30M</b> • <b>city=Mbarara</b>
        </div>
      )}

      <div className="mt-4">
        <FilterChips />
      </div>

      <div className="mt-4 grid grid-cols-[260px_1fr] gap-6 max-lg:grid-cols-1">
        {/* filters sidebar desktop */}
        <aside className="hidden lg:block space-y-3">
          <div className="bg-white rounded-[16px] border border-[#e6ece9] p-4 shadow-card">
            <div className="font-[700] text-[13.5px] mb-3">Filters</div>
            {[
              ['Price','UGX 1M – 100M'],
              ['Condition','Used • New'],
              ['Location','Kampala, Mbarara…'],
              ['Year','2010 – 2025'],
              ['Transmission','Auto / Manual'],
            ].map(([l,v])=>(
              <div key={l} className="text-[12.5px] py-[8px] border-b border-dashed border-[#edf2f0] last:border-0">
                <div className="text-ccmuted">{l}</div>
                <div className="font-[600]">{v}</div>
              </div>
            ))}
            <button className="w-full mt-3 text-[12.5px] font-[700] bg-ccink text-white py-[9px] rounded-[11px]">Apply</button>
          </div>
          <div className="bg-[#fffbef] border border-[#f3e3a6] rounded-[14px] p-3 text-[12px] text-[#7a5d00]">
            Save this search → get FCM alerts when new matches post.
          </div>
        </aside>

        {/* results */}
        <div>
          {loading ? <SkeletonGrid count={10} /> : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-[12px] sm:gap-[16px]">
                {results.map((r,i)=>(<ListingCard key={i} {...r} />))}
              </div>
              <div className="flex justify-center mt-8">
                <button
                  onClick={()=>setLoading(true)}
                  className="text-[13px] font-[600] px-5 py-[11px] rounded-[14px] border border-[#dde4e2] bg-white hover:border-cc/40"
                >
                  Load more – infinite scroll
                </button>
              </div>
              <div className="text-center text-[11px] text-ccmuted mt-3">Page 1 • SEO paginated • SSR + ISR 60s</div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function SearchPage(){
  return <Suspense fallback={<div className="max-w-[1220px] mx-auto px-4 sm:px-6 py-6"><SkeletonGrid/></div>}><Inner/></Suspense>;
}
