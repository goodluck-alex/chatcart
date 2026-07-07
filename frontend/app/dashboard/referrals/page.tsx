'use client';
import { useEffect, useState } from 'react';

export default function ReferralsPage(){
  const [data, setData] = useState<any>(null);
  useEffect(()=>{
    fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api'}/referral/demo-me/stats`)
      .then(r=>r.ok?r.json():null).then(d=>d && setData(d)).catch(()=>{});
  },[]);
  const s = data || { code:'CC-GOODL-7F3', clicks:47, signups:8, qualified:5, totalValueUGX:75000, leaderboardRank:34 };
  const inviteUrl = `https://chatcart.com/join?ref=${s.code}`;
  const qr = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(inviteUrl)}`;

  const copy = async (t:string)=>{ try{ await navigator.clipboard.writeText(t); alert('Copied'); }catch{} };

  return (
    <div className="max-w-[960px] mx-auto px-4 sm:px-6 py-6">
      <h1 className="text-[22px] font-[800]">Referral program</h1>
      <p className="text-[13px] text-ccmuted mt-1">Invite friends – you both earn Featured days. No cash payouts – ChatCart never holds funds.</p>

      <div className="grid md:grid-cols-[1fr_300px] gap-4 mt-5">
        <div className="bg-white rounded-[18px] border p-5 shadow-card">
          <div className="text-[12.5px] text-ccmuted">Your invite link</div>
          <div className="flex gap-2 mt-2">
            <input readOnly value={inviteUrl} className="flex-1 border rounded-[12px] px-3 py-[10px] text-[13px] bg-[#f7f8f7]" />
            <button onClick={()=>copy(inviteUrl)} className="px-3 py-[10px] rounded-[12px] border text-[12.5px] font-[600]">Copy</button>
          </div>
          <div className="flex gap-2 mt-3 text-[12px] flex-wrap">
            <a className="px-3 py-[8px] rounded-[10px] bg-[#25D366] text-white font-[600]" href={`https://wa.me/?text=${encodeURIComponent('Join me on ChatCart – AI classifieds Uganda 🇺🇬 '+inviteUrl)}`} target="_blank">WhatsApp</a>
            <button className="px-3 py-[8px] rounded-[10px] border">X / Twitter</button>
            <button className="px-3 py-[8px] rounded-[10px] border">Facebook</button>
            <button className="px-3 py-[8px] rounded-[10px] border">Telegram</button>
          </div>
          <div className="text-[11.5px] text-ccmuted mt-3">
            Reward: inviter <b>3 days Featured</b> • invitee <b>2 days Featured</b> • after first listing goes live.
          </div>
        </div>
        <div className="bg-white rounded-[18px] border p-4 shadow-card text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qr} width={180} height={180} alt="referral qr" className="mx-auto rounded-[12px]" />
          <div className="text-[12px] font-[700] mt-2">{s.code}</div>
          <div className="text-[11px] text-ccmuted">Scan to join</div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-[12px] mt-4">
        {[
          {l:'Clicks', v:s.clicks},
          {l:'Signups', v:s.signups},
          {l:'Qualified', v:s.qualified},
          {l:'Rewards UGX', v: s.totalValueUGX.toLocaleString()},
        ].map(x=>(
          <div key={x.l} className="bg-white rounded-[16px] border p-4">
            <div className="text-[11.5px] text-ccmuted">{x.l}</div>
            <div className="text-[22px] font-[800]">{x.v}</div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-[18px] border mt-4 p-4">
        <div className="font-[700] text-[14px] mb-2">Recent rewards</div>
        <ul className="text-[13px] space-y-2 text-[#32413e]">
          <li>Jun 28 – +3 days Featured – Ivan K. joined via your link</li>
          <li>Jun 14 – +3 days Featured – Sarah N. posted first listing</li>
          <li>Jun 02 – +2 days Featured – welcome bonus</li>
        </ul>
        <div className="text-[11.5px] text-ccmuted mt-3">Leaderboard rank #{s.leaderboardRank} Uganda • Top 5% referrers</div>
      </div>
    </div>
  );
}
