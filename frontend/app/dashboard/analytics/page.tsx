'use client';
import { useState } from 'react';
import Link from 'next/link';

export default function AnalyticsPage(){
  const [range, setRange] = useState<'7d'|'30d'|'90d'>('30d');
  // mock API data – replace with fetch(`/api/analytics/seller/demo-seller?range=${range}`)
  const funnel = [
    { label:'Impressions', v: 18400 },
    { label:'Listing views', v: 4820 },
    { label:'Saves', v: 252 },
    { label:'Chats started', v: 164 },
    { label:'Phone reveals', v: 71 },
  ];
  const maxF = funnel[0].v;

  return (
    <div className="max-w-[1220px] mx-auto px-4 sm:px-6 py-5 pb-28 lg:pb-8">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <div className="text-[12px] text-ccmuted"><Link href="/dashboard">Dashboard</Link> › Analytics</div>
          <h1 className="text-[22px] font-[800] text-ccink">Seller & Store Insights</h1>
        </div>
        <div className="flex gap-2">
          {(['7d','30d','90d'] as const).map(r=>(
            <button key={r} onClick={()=>setRange(r)} className={`text-[12.5px] font-[600] px-3 py-[7px] rounded-[10px] border ${range===r?'bg-ccink text-white border-ccink':'bg-white border-[#dde4e2]'}`}>{r}</button>
          ))}
          <button className="text-[12.5px] font-[600] px-3 py-[7px] rounded-[10px] border bg-white">Export CSV</button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-[14px] mt-5">
        {/* funnel */}
        <div className="lg:col-span-2 bg-white rounded-[18px] border border-[#e6ece9] p-[18px] shadow-card">
          <div className="font-[750] mb-3">Conversion funnel – {range}</div>
          <div className="space-y-[10px]">
            {funnel.map((f,i)=>{
              const pct = Math.round(f.v / maxF * 100);
              const conv = i>0 ? (f.v / funnel[i-1].v * 100).toFixed(1) : '100';
              return (
                <div key={f.label}>
                  <div className="flex justify-between text-[12.5px] mb-1">
                    <span className="font-[600]">{f.label}</span>
                    <span className="text-ccmuted">{f.v.toLocaleString()} • {conv}%</span>
                  </div>
                  <div className="h-[14px] bg-[#eef4ef] rounded-full overflow-hidden">
                    <div className="h-full bg-cc rounded-full transition-all" style={{width: `${pct}%`}} />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="text-[11.5px] text-ccmuted mt-3">CTR 3.4% • Save rate 5.2% • Chat-to-view 3.4% – above marketplace median (2.1%)</div>
        </div>

        {/* traffic */}
        <div className="bg-white rounded-[18px] border border-[#e6ece9] p-[18px] shadow-card">
          <div className="font-[750] mb-3">Traffic sources</div>
          {[
            {s:'Organic search', p:42},
            {s:'WhatsApp share', p:24},
            {s:'ChatCart browse', p:18},
            {s:'Facebook', p:9},
            {s:'Direct / QR', p:7},
          ].map(t=>(
            <div key={t.s} className="mb-[10px]">
              <div className="flex justify-between text-[12.5px]"><span>{t.s}</span><span className="font-[600]">{t.p}%</span></div>
              <div className="h-[7px] bg-[#f0f4f2] rounded-full mt-1"><div className="h-full bg-[#1f9d63] rounded-full" style={{width:`${t.p}%`}}/></div>
            </div>
          ))}
          <div className="text-[11px] text-ccmuted mt-2">SEO-first pays off: 42% organic. Share links include UTM.</div>
        </div>
      </div>

      {/* category + geo */}
      <div className="grid md:grid-cols-2 gap-[14px] mt-[14px]">
        <div className="bg-white rounded-[18px] border border-[#e6ece9] p-[16px] shadow-card">
          <div className="font-[750] text-[14px] mb-2">Category breakdown</div>
          <table className="w-full text-[13px]">
            <thead className="text-[11px] text-ccmuted"><tr><th className="text-left py-1">Category</th><th className="text-right">Listings</th><th className="text-right">Views</th></tr></thead>
            <tbody>
              <tr><td className="py-[7px]">Mobile Phones</td><td className="text-right">8</td><td className="text-right">2,140</td></tr>
              <tr><td className="py-[7px]">Computers</td><td className="text-right">4</td><td className="text-right">890</td></tr>
              <tr><td className="py-[7px]">Electronics</td><td className="text-right">2</td><td className="text-right">410</td></tr>
            </tbody>
          </table>
        </div>
        <div className="bg-white rounded-[18px] border border-[#e6ece9] p-[16px] shadow-card">
          <div className="font-[750] text-[14px] mb-2">Top cities</div>
          <ul className="text-[13px] space-y-[7px]">
            <li className="flex justify-between"><span>Kampala</span><span>3,420 views • 71%</span></li>
            <li className="flex justify-between"><span>Mbarara</span><span>620 views • 13%</span></li>
            <li className="flex justify-between"><span>Jinja</span><span>310 views • 6%</span></li>
            <li className="flex justify-between"><span>Entebbe</span><span>210 views • 4%</span></li>
          </ul>
          <div className="text-[11px] text-ccmuted mt-3">OpenStreetMap heatmap – no Google cost</div>
        </div>
      </div>

      {/* listing insights table */}
      <div className="bg-white rounded-[18px] border border-[#e6ece9] shadow-card mt-[14px] overflow-hidden">
        <div className="px-[16px] py-[12px] border-b font-[700] text-[14px]">Listing insights – AI quality scores</div>
        <div className="overflow-x-auto">
          <table className="w-full text-[13px] min-w-[720px]">
            <thead className="bg-[#fafcfa] text-[11.5px] text-ccmuted">
              <tr>
                <th className="text-left px-4 py-2 font-[600]">Listing</th>
                <th className="text-right px-3">Views</th>
                <th className="text-right px-3">CTR</th>
                <th className="text-right px-3">Quality</th>
                <th className="text-right px-3">Scam risk</th>
                <th className="text-right px-4">Action</th>
              </tr>
            </thead>
            <tbody>
              {[
                {t:'iPhone 14 Pro 256GB', v:510, ctr:6.1, q:91, s:0.07},
                {t:'Toyota Premio 2015', v:342, ctr:4.1, q:87, s:0.06},
                {t:'MacBook Pro M2', v:201, ctr:4.5, q:84, s:0.05},
                {t:'Samsung S23 Ultra', v:156, ctr:5.1, q:79, s:0.08},
              ].map((r,i)=>(
                <tr key={i} className="border-t border-[#f2f5f3]">
                  <td className="px-4 py-[10px] font-[550]">{r.t}</td>
                  <td className="text-right px-3">{r.v}</td>
                  <td className="text-right px-3">{r.ctr}%</td>
                  <td className="text-right px-3"><span className={`px-2 py-1 rounded-full text-[11px] font-[700] ${r.q>85?'bg-ccmint text-[#0a6a3b]':'bg-amber-50 text-amber-700'}`}>{r.q}</span></td>
                  <td className="text-right px-3 text-[12px]">{Math.round(r.s*100)}% LOW</td>
                  <td className="text-right px-4"><button className="text-[11.5px] text-cc font-[650]">Boost →</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="text-[11px] text-ccmuted mt-4">API: <code>/api/analytics/seller/:id?range=30d</code> • <code>/api/analytics/store/:slug</code> • <code>/api/analytics/listing/:id</code></div>
    </div>
  );
}
