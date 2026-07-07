'use client';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { api } from '@/lib/api';

type Kpis = {
  activeListings: number;
  totalListings: number;
  totalViews: number;
  chats30d: number;
  favorites30d: number;
  shares: number;
  ctr: number;
  favRate: number;
};

export default function DashboardHome(){
  const [range, setRange] = useState<'7d'|'30d'|'90d'>('30d');
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(()=>{
    // demo sellerId – in prod from auth
    const sellerId = 'demo-seller';
    fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api'}/analytics/seller/${sellerId}?range=${range}`)
      .then(r=> r.ok ? r.json() : null)
      .then(d=> { if(d && !d.error) setData(d); setLoading(false); })
      .catch(()=> setLoading(false));
  }, [range]);

  const k = (data?.kpis || {
    activeListings: 14, totalListings: 22, totalViews: 4820,
    chats30d: 87, favorites30d: 142, shares: 56,
    ctr: 3.4, favRate: 5.2
  }) as Kpis;

  const series = data?.series || Array.from({length: range==='7d'?7:30}, (_,i)=>({
    date: `${i+1}`,
    views: Math.round(120 + Math.sin(i/3)*40 + Math.random()*50),
    chats: Math.round(6 + Math.random()*8),
    leads: Math.round(2 + Math.random()*4)
  }));

  const maxV = Math.max(...series.map((s:any)=>s.views),1);

  return (
    <div className="max-w-[1220px] mx-auto px-4 sm:px-6 py-5 sm:py-7 pb-28 lg:pb-8">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-[24px] font-[800] tracking-[-0.015em] text-ccink">Seller Dashboard</h1>
          <div className="text-[12.5px] text-ccmuted">Goodlex Electronics • Trust 92 • Verified Business</div>
        </div>
        <div className="flex items-center gap-2">
          {(['7d','30d','90d'] as const).map(r=>(
            <button key={r} onClick={()=>setRange(r)}
              className={`text-[12.5px] font-[650] px-3 py-[7px] rounded-[10px] border ${range===r ? 'bg-ccink text-white border-ccink':'bg-white border-[#dde4e2] hover:border-cc/30'}`}>
              {r}
            </button>
          ))}
          <Link href="/post" className="text-[12.5px] font-[700] bg-cc text-white px-3 py-[7px] rounded-[10px]">+ New listing</Link>
        </div>
      </div>

      {/* KPI grid – 2 col mobile */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-[12px] sm:gap-[14px] mt-5">
        {[
          {l:'Active listings', v:k.activeListings, s:`${k.totalListings} total`, c:'text-ccink'},
          {l:'Views', v:k.totalViews.toLocaleString(), s:'+18% vs prev', c:'text-ccink'},
          {l:'Chats', v:k.chats30d, s:`${k.ctr}% CTR`, c:'text-cc'},
          {l:'Saves', v:k.favorites30d, s:`${k.favRate}% save rate`, c:'text-ccink'},
        ].map((x,i)=>(
          <div key={i} className="bg-white rounded-[18px] border border-[#e6ece9] p-[15px] shadow-card">
            <div className="text-[11.5px] text-ccmuted font-[600]">{x.l}</div>
            <div className={`text-[26px] font-[800] tracking-[-0.015em] ${x.c}`}>{x.v}</div>
            <div className="text-[11.5px] text-ccmuted">{x.s}</div>
          </div>
        ))}
      </div>

      {/* chart */}
      <div className="grid lg:grid-cols-[1.45fr_.95fr] gap-[14px] mt-[14px]">
        <div className="bg-white rounded-[18px] border border-[#e6ece9] p-[16px] sm:p-[20px] shadow-card">
          <div className="flex items-center justify-between mb-3">
            <div className="font-[750] text-[15px]">Views & leads – {range}</div>
            <div className="text-[11px] text-ccmuted">OpenStreetMap • Uganda</div>
          </div>
          {/* simple bar chart */}
          <div className="flex items-end gap-[5px] sm:gap-[7px] h-[170px] sm:h-[200px] overflow-x-auto no-scrollbar">
            {series.map((s:any, i:number)=>(
              <div key={i} className="flex-1 min-w-[14px] sm:min-w-[18px] flex flex-col items-center justify-end h-full group">
                <div className="w-full bg-[#e7f6eb] rounded-t-[6px] relative group-hover:bg-[#d4f0dc] transition" style={{height: `${(s.views/maxV)*100}%`, minHeight:6}}>
                  <div className="absolute -top-5 left-1/2 -translate-x-1/2 text-[9px] text-ccmuted opacity-0 group-hover:opacity-100">{s.views}</div>
                </div>
                <div className="text-[9px] text-ccmuted mt-1 hidden sm:block">{s.date}</div>
              </div>
            ))}
          </div>
          <div className="flex gap-4 text-[11.5px] text-ccmuted mt-3">
            <span>● <b className="text-ccink">{series.reduce((a:number,b:any)=>a+b.views,0).toLocaleString()}</b> views</span>
            <span>● <b>{series.reduce((a:number,b:any)=>a+b.chats,0)}</b> chats</span>
            <span>● <b>{series.reduce((a:number,b:any)=>a+b.leads,0)}</b> qualified leads</span>
          </div>
        </div>

        {/* insights */}
        <div className="bg-white rounded-[18px] border border-[#e6ece9] p-[16px] shadow-card">
          <div className="font-[750] text-[14px] mb-2">AI Insights</div>
          <ul className="text-[13px] space-y-[9px] text-[#2d3d3a]">
            {(data?.insights || [
              'Top listing: iPhone 14 Pro – 510 views, 6.1% chat rate.',
              'Best time to post: Tue–Thu 7–9pm EAT.',
              'Add 2 more photos to Bajaj Boxer → +34% expected views.',
              'Response time 18 min – aim <10 min for Trusted Seller badge.'
            ]).map((t:string,i:number)=>(<li key={i}>• {t}</li>))}
          </ul>
          <Link href="/dashboard/analytics" className="inline-block mt-3 text-[12.5px] font-[700] text-cc">Open full analytics →</Link>
        </div>
      </div>

      {/* top listings */}
      <div className="bg-white rounded-[18px] border border-[#e6ece9] shadow-card mt-[14px] overflow-hidden">
        <div className="px-[16px] py-[13px] border-b border-[#eef2f0] flex items-center justify-between">
          <div className="font-[750] text-[14.5px]">Top listings</div>
          <Link href="/dashboard/analytics" className="text-[12px] text-cc font-[600]">See all</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead className="text-[11.5px] text-ccmuted bg-[#fafbfa]">
              <tr>
                <th className="text-left font-[600] px-[16px] py-[9px]">Listing</th>
                <th className="text-right font-[600] px-[12px]">Views</th>
                <th className="text-right font-[600] px-[12px]">Saves</th>
                <th className="text-right font-[600] px-[12px]">Chats</th>
                <th className="text-right font-[600] px-[16px]">CTR</th>
              </tr>
            </thead>
            <tbody>
              {(data?.topListings || [
                {title:'iPhone 14 Pro 256GB – Boxed', viewCount:510, favoriteCount:34, chatCount:31},
                {title:'Toyota Premio 2015 – Clean', viewCount:342, favoriteCount:18, chatCount:14},
                {title:'MacBook Pro M2 16GB', viewCount:201, favoriteCount:12, chatCount:9},
                {title:'2BR Apartment Ntinda', viewCount:188, favoriteCount:9, chatCount:7},
                {title:'Samsung S23 Ultra 512GB', viewCount:156, favoriteCount:11, chatCount:8},
              ]).map((l:any,i:number)=>(
                <tr key={i} className="border-t border-[#f1f4f3] hover:bg-[#fafcfb]">
                  <td className="px-[16px] py-[11px] font-[550] max-w-[340px] truncate">{l.title}</td>
                  <td className="text-right px-[12px]">{l.viewCount ?? 0}</td>
                  <td className="text-right px-[12px]">{l.favoriteCount ?? 0}</td>
                  <td className="text-right px-[12px]">{l.chatCount ?? 0}</td>
                  <td className="text-right px-[16px] text-ccmuted">{l.viewCount ? ((l.chatCount||0)/l.viewCount*100).toFixed(1):'0'}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* quick actions */}
      <div className="grid sm:grid-cols-3 gap-[12px] mt-[14px] text-[13px]">
        <Link href="/dashboard/store" className="bg-white rounded-[16px] border border-[#e6ece9] p-4 shadow-card hover:shadow-cardh transition">
          <div className="font-[700]">Store insights →</div>
          <div className="text-ccmuted text-[12.5px] mt-1">Traffic sources, followers, category breakdown, QR</div>
        </Link>
        <Link href="/saved-searches" className="bg-white rounded-[16px] border border-[#e6ece9] p-4 shadow-card hover:shadow-cardh transition">
          <div className="font-[700]">Saved-search alerts</div>
          <div className="text-ccmuted text-[12.5px] mt-1">Email + FCM • 14 active • 3 fired today</div>
        </Link>
        <button className="bg-white rounded-[16px] border border-[#e6ece9] p-4 shadow-card text-left hover:shadow-cardh transition">
          <div className="font-[700]">Export CSV</div>
          <div className="text-ccmuted text-[12.5px] mt-1">Listings, views, chats – last 90 days</div>
        </button>
      </div>
    </div>
  );
}
