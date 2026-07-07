'use client';
import { useState } from 'react';

export function AiAssistant({ compact=false }: { compact?: boolean }){
  const [run, setRun] = useState(false);
  return (
    <div className={`bg-gradient-to-r from-ccmint via-white to-white border border-[#d7f2e2] rounded-[18px] ${compact ? 'p-4' : 'p-5'}`}>
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-[13px] bg-cc text-white flex items-center justify-center font-[800]">AI</div>
        <div className="flex-1">
          <div className="font-[800] text-[15px] text-ccink">AI Listing Assistant</div>
          <div className="text-[12.5px] text-ccmuted">Photo → title • description • category • price • scam guard</div>
          {!run ? (
            <button onClick={()=>setRun(true)} className="mt-3 text-[12.5px] font-[700] bg-ccink text-white px-[14px] py-[8px] rounded-[11px]">Analyze image →</button>
          ) : (
            <div className="mt-3 text-[13px] space-y-1 bg-white/70 rounded-[12px] p-3 border border-[#d9efe0]">
              <div><b>Detected:</b> iPhone 14 Pro (92%)</div>
              <div><b>Title:</b> iPhone 14 Pro 256GB – Excellent Condition</div>
              <div><b>Category:</b> Mobile Phones</div>
              <div><b>Price:</b> UGX 2.9M – 3.4M</div>
              <div className="text-[11.5px] text-[#1c7a46]">✓ Scam 7% LOW • Duplicate: none • Quality 87/100</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
