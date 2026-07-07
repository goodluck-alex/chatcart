'use client';
import { QRShare, QRInline } from '@/components/QRShare';
import Link from 'next/link';
import { useState, useEffect } from 'react';

export default function StoreInsightsPage(){
  const storeSlug = 'goodlex-electronics';
  const storeUrl = `https://chatcart.com/store/${storeSlug}`;
  const [data, setData] = useState<any>(null);

  useEffect(()=>{
    fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api'}/analytics/store/${storeSlug}?range=30d`)
      .then(r=>r.ok ? r.json() : null)
      .then(setData)
      .catch(()=>{});
  }, []);

  const s = data?.store || { name:'Goodlex Electronics', verified:true, trustScore:92, planType:'BUSINESS', listingLimit:500 };
  const k = data?.kpis || { activeListings:14, totalViews:4820, chats30d:87, ctr:3.4 };

  return (
    <div className="max-w-[1220px] mx-auto px-4 sm:px-6 py-5 pb-28 lg:pb-8">
      <div className="text-[12px] text-ccmuted mb-1"><Link href="/dashboard">Dashboard</Link> › Store insights</div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-[800] text-ccink">{s.name} {s.verified && <span className="text-[11px] bg-[#e7f0ff] text-[#1a5fff] px-[8px] py-[3px] rounded-full ml-2 font-[700]">✓ Verified Business</span>}</h1>
          <div className="text-[12.5px] text-ccmuted">Trust {s.trustScore} • {s.planType} plan • {k.activeListings} / {s.listingLimit} listings used • chatcart.com/store/{storeSlug}</div>
        </div>
        <div className="flex gap-2">
          <QRShare url={storeUrl} title="Store QR" />
          <Link href={`/store/${storeSlug}`} className="text-[12.5px] font-[600] px-3 py-[8px] rounded-[11px] border bg-white">View public store →</Link>
        </div>
      </div>

      {/* KPI */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-[12px] mt-5">
        {[
          {l:'Store views 30d', v:(data?.storeViews || 5540).toLocaleString()},
          {l:'Followers', v:'312', s:'+12 this month'},
          {l:'Listings active', v:k.activeListings, s:`${s.listingLimit - k.activeListings} slots left`},
          {l:'Chat response', v:'~5 min', s:'Top 5% sellers'},
        ].map((x,i)=>(
          <div key={i} className="bg-white rounded-[16px] border border-[#e6ece9] p-[14px] shadow-card">
            <div className="text-[11.5px] text-ccmuted font-[600]">{x.l}</div>
            <div className="text-[22px] font-[800]">{x.v}</div>
            {x.s && <div className="text-[11px] text-ccmuted">{x.s}</div>}
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-[1fr_320px] gap-[14px] mt-[14px]">
        {/* traffic + categories */}
        <div className="bg-white rounded-[18px] border border-[#e6ece9] p-[16px] shadow-card">
          <div className="font-[750] mb-3">Traffic sources – 30 days</div>
          {(data?.traffic || [
            {source:'Organic search', pct:42},
            {source:'WhatsApp share', pct:24},
            {source:'ChatCart browse', pct:18},
            {source:'Facebook', pct:9},
            {source:'Direct / QR', pct:7},
          ]).map((t:any)=>(
            <div key={t.source} className="mb-[10px]">
              <div className="flex justify-between text-[12.5px]"><span>{t.source}</span><b>{t.pct}%</b></div>
              <div className="h-[8px] bg-[#f0f4f2] rounded-full mt-1"><div className="h-full bg-cc rounded-full" style={{width:`${t.pct}%`}}/></div>
            </div>
          ))}
          <div className="text-[11px] text-ccmuted mt-2">UTM tracked • QR scans counted as Direct</div>
        </div>

        {/* QR card */}
        <div className="bg-white rounded-[18px] border border-[#e6ece9] p-[16px] shadow-card text-center">
          <div className="font-[700] text-[14px] mb-2">Store QR</div>
          <div className="flex justify-center">
            <QRInline url={storeUrl} size={148} />
          </div>
          <div className="text-[11.5px] text-ccmuted mt-2 break-all">{storeUrl}</div>
          <div className="flex gap-2 justify-center mt-3">
            <QRShare url={storeUrl} title="Share" />
          </div>
          <div className="text-[10.5px] text-ccmuted mt-2">Print for shop • scan → open store instantly</div>
        </div>
      </div>

      {/* category table */}
      <div className="bg-white rounded-[18px] border border-[#e6ece9] shadow-card mt-[14px] overflow-hidden">
        <div className="px-[16px] py-[12px] border-b font-[700] text-[14px]">Category performance</div>
        <table className="w-full text-[13px]">
          <thead className="bg-[#fafcfa] text-[11.5px] text-ccmuted">
            <tr><th className="text-left px-4 py-2">Category</th><th className="text-right px-3">Listings</th><th className="text-right px-3">Views</th><th className="text-right px-4">Avg CTR</th></tr>
          </thead>
          <tbody>
            {(data?.categories || [
              {name:'Mobile Phones', listings:8, views:2140},
              {name:'Computers', listings:4, views:890},
              {name:'Electronics', listings:2, views:410},
            ]).map((c:any)=>(
              <tr key={c.name} className="border-t border-[#f2f5f3]">
                <td className="px-4 py-[10px] font-[550]">{c.name}</td>
                <td className="text-right px-3">{c.listings}</td>
                <td className="text-right px-3">{c.views.toLocaleString()}</td>
                <td className="text-right px-4 text-ccmuted">{(2.8 + Math.random()*2).toFixed(1)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* plan */}
      <div className="mt-[14px] bg-gradient-to-r from-ccmint to-white border border-[#cdecd8] rounded-[16px] p-[16px] flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="font-[750]">Business plan – 500 listings</div>
          <div className="text-[12.5px] text-[#2a6a44]">147 / 500 used • Renew Mar 12, 2026 • UGX 120,000 / mo</div>
        </div>
        <div className="flex gap-2 text-[12.5px]">
          <button className="px-3 py-[8px] rounded-[10px] border bg-white font-[600]">Upgrade to Enterprise</button>
          <button className="px-3 py-[8px] rounded-[10px] bg-ccink text-white font-[700]">Store analytics CSV</button>
        </div>
      </div>
    </div>
  );
}
