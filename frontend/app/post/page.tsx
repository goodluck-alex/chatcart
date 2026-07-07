'use client';
import { useState } from 'react';
import { AiAssistant } from '@/components/AiAssistant';

export default function PostPage(){
  const [ai, setAi] = useState(true);
  return (
    <div className="max-w-[920px] mx-auto px-4 sm:px-6 py-6 sm:py-8">
      <h1 className="text-[24px] sm:text-[28px] font-[800] tracking-[-0.015em] text-ccink">Post a listing – AI assisted</h1>
      <p className="text-[13.5px] text-ccmuted mt-1">AI generates title, description, category, tags & UGX price. You approve before publish.</p>

      <div className="mt-5 grid lg:grid-cols-[1.1fr_.9fr] gap-5">
        <div className="bg-white rounded-[20px] border border-[#e6ece9] p-5 shadow-card space-y-4">
          <div className="border-2 border-dashed border-[#cfe8d8] rounded-[18px] p-8 text-center bg-ccmint/40">
            <div className="text-[28px]">📷</div>
            <div className="font-[750] mt-1">Upload product photos</div>
            <div className="text-[12px] text-ccmuted">3 images free • 5 verified • auto WebP • 1200px • &lt;180kb</div>
            <div className="flex justify-center gap-2 mt-3">
              <button className="border border-[#dde4e2] bg-white text-[13px] font-[600] px-4 py-[9px] rounded-[12px]">Choose images</button>
              <button onClick={()=>setAi(!ai)} className="bg-ccink text-white text-[12.5px] font-[700] px-4 py-[9px] rounded-[12px]">Run AI</button>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <label className="text-[12.5px] font-[600] text-ccink">Title
              <input className="mt-[6px] w-full border border-[#dde4e2] rounded-[13px] px-3 py-[11px] text-[14px] outline-none focus:ring-2 focus:ring-cc/20" defaultValue="iPhone 14 Pro 256GB – Excellent Condition" />
            </label>
            <label className="text-[12.5px] font-[600] text-ccink">Price (UGX)
              <input className="mt-[6px] w-full border border-[#dde4e2] rounded-[13px] px-3 py-[11px] text-[14px] outline-none focus:ring-2 focus:ring-cc/20" defaultValue="3200000" />
            </label>
            <label className="text-[12.5px] font-[600] text-ccink">Category
              <select className="mt-[6px] w-full border border-[#dde4e2] rounded-[13px] px-3 py-[11px] text-[14px] bg-white">
                <option>Mobile Phones</option><option>Electronics</option><option>Vehicles</option>
              </select>
            </label>
            <label className="text-[12.5px] font-[600] text-ccink">Condition
              <select className="mt-[6px] w-full border border-[#dde4e2] rounded-[13px] px-3 py-[11px] text-[14px] bg-white">
                <option>Like New</option><option>Good</option><option>New</option>
              </select>
            </label>
          </div>

          <label className="block text-[12.5px] font-[600] text-ccink">Description
            <textarea className="mt-[6px] w-full border border-[#dde4e2] rounded-[13px] px-3 py-[11px] text-[14px] h-[130px] outline-none focus:ring-2 focus:ring-cc/20" defaultValue="Genuine Apple iPhone 14 Pro, 256GB, Deep Purple. 100% battery health, boxed with original accessories. Used carefully for 8 months. Face ID perfect. Shop warranty included – Goodlex Electronics, Kampala." />
          </label>

          <div className="flex flex-wrap gap-3 items-center">
            <button className="bg-cc text-white font-[750] px-5 py-[12px] rounded-[14px] shadow-fab">Publish listing</button>
            <button className="border border-[#dde4e2] bg-white px-5 py-[12px] rounded-[14px] text-[13.5px] font-[600]">Save draft</button>
            <span className="text-[11.5px] text-ccmuted">AI assists – not auto-publish • expires in 30 days</span>
          </div>
        </div>

        <div className="space-y-4">
          {ai && <AiAssistant />}
          <div className="bg-white rounded-[18px] border border-[#e6ece9] p-4 shadow-card text-[13px]">
            <div className="font-[700] mb-2">Trust checklist</div>
            <ul className="space-y-[6px] text-[#3a4946]">
              <li>✅ Clear photos (≥3)</li>
              <li>✅ Accurate title</li>
              <li>✅ Real price in UGX</li>
              <li>✅ Location set (Kampala)</li>
              <li>✅ Phone verified</li>
            </ul>
            <div className="mt-3 text-[11.5px] bg-ccmint border border-[#cdecd8] text-[#12633a] px-3 py-[8px] rounded-[11px]">AI quality 87/100 • Scam risk 7% LOW</div>
          </div>
          <div className="bg-[#fffbef] border border-[#f3e3a6] rounded-[14px] p-3 text-[12px] text-[#7a5d00]">
            Tip: Listings with 4+ photos get 3.2× more chats. Verified stores get 5× reach.
          </div>
        </div>
      </div>
    </div>
  );
}
