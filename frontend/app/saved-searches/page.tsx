'use client';
import { useState } from 'react';
import Link from 'next/link';

const mock = [
  { id:'1', name:'Toyota Premio Mbarara', query:'Used Toyota Premio under UGX 30M in Mbarara', filters:{ city:'Mbarara', maxPrice:30000000, brand:'Toyota'}, alert:true, lastRun:'12m ago', matches:2 },
  { id:'2', name:'iPhone 14 Kampala', query:'iPhone 14 Pro', filters:{ city:'Kampala', maxPrice:3500000 }, alert:true, lastRun:'1h ago', matches:0 },
  { id:'3', name:'2BR Ntinda', query:'2 bedroom Ntinda', filters:{ bedrooms:2, city:'Kampala'}, alert:false, lastRun:'3h ago', matches:1 },
];

export default function SavedSearchesPage(){
  const [items, setItems] = useState(mock);
  const toggle = (id:string)=> setItems(s=> s.map(x=> x.id===id ? {...x, alert: !x.alert} : x));
  return (
    <div className="max-w-[920px] mx-auto px-4 sm:px-6 py-6">
      <div className="flex items-baseline justify-between mb-4">
        <h1 className="text-[22px] font-[800] text-ccink">Saved searches</h1>
        <Link href="/search" className="text-[12.5px] font-[700] text-cc">+ New alert</Link>
      </div>
      <p className="text-[13px] text-ccmuted mb-4">Get email + push (FCM) when new listings match. AI-powered, runs every 30 min.</p>
      <div className="space-y-[12px]">
        {items.map(s=>(
          <div key={s.id} className="bg-white rounded-[16px] border border-[#e6ece9] p-[16px] shadow-card">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-[700] text-[15px]">{s.name}</div>
                <div className="text-[12.5px] text-ccmuted mt-[2px]">“{s.query}”</div>
                <div className="text-[11.5px] text-ccmuted mt-1">
                  {s.filters.city && <>📍 {s.filters.city} • </>}
                  {s.filters.maxPrice && <>max UGX {Number(s.filters.maxPrice).toLocaleString()} • </>}
                  last run {s.lastRun}
                </div>
              </div>
              <div className="text-right">
                <div className={`text-[11px] font-[700] px-[9px] py-[4px] rounded-full ${s.matches>0 ? 'bg-ccmint text-[#0a6a3b]' : 'bg-gray-100 text-ccmuted'}`}>
                  {s.matches} new
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3 mt-3 text-[12.5px]">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={s.alert} onChange={()=>toggle(s.id)} className="accent-[#00b14f]" />
                <span className="font-[600]">Email + Push alerts</span>
              </label>
              <Link href={`/search?q=${encodeURIComponent(s.query)}`} className="text-cc font-[600]">View results →</Link>
              <button className="text-ccmuted ml-auto">•••</button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 bg-[#f8fdf9] border border-[#d7f2e2] rounded-[14px] p-4 text-[12.5px] text-[#236a45]">
        <b>How alerts work:</b> ChatCart runs your saved searches every 30 min (BullMQ). New matches → in-app notification + FCM push + email (Resend).<br/>
        API: <code>POST /api/notifications/saved-search/run</code> • Cron: <code>@Cron(EVERY_30_MINUTES)</code>
      </div>
    </div>
  );
}
