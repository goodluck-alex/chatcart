'use client';
import { useState } from 'react';

export function QRShare({ url, title = 'Share', size = 180 }: { url: string; title?: string; size?: number }){
  const [open, setOpen] = useState(false);
  const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(url)}&qzone=1&color=002f34&bgcolor=ffffff`;
  const copy = async ()=>{
    try { await navigator.clipboard.writeText(url); alert('Link copied'); } catch{}
  };
  return (
    <>
      <button onClick={()=>setOpen(true)} className="text-[12.5px] font-[600] px-3 py-[8px] rounded-[11px] border border-[#dde4e2] bg-white hover:border-cc/30">
        {title} • QR
      </button>
      {open && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center">
          <div className="absolute inset-0 bg-ccink/55" onClick={()=>setOpen(false)} />
          <div className="relative bg-white rounded-[20px] p-5 shadow-2xl w-[320px] text-center border border-[#e6ece9]">
            <div className="font-[750] text-[15px] mb-2">Scan to open</div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qrSrc} width={size} height={size} alt="QR" className="mx-auto rounded-[12px] border" />
            <div className="text-[11.5px] text-ccmuted break-all mt-3">{url}</div>
            <div className="flex gap-2 mt-3 justify-center">
              <button onClick={copy} className="text-[12px] font-[600] px-3 py-[8px] rounded-[10px] border">Copy link</button>
              <a href={qrSrc} download="chatcart-qr.png" className="text-[12px] font-[700] px-3 py-[8px] rounded-[10px] bg-cc text-white">Download PNG</a>
              <button onClick={()=>setOpen(false)} className="text-[12px] px-3 py-[8px] rounded-[10px] border">Close</button>
            </div>
            <div className="text-[10.5px] text-ccmuted mt-2">Print for shop window • market stall • flyers</div>
          </div>
        </div>
      )}
    </>
  );
}

// Compact inline
export function QRInline({ url, size=96 }: { url:string; size?:number }){
  const src = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(url)}&margin=0`;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} width={size} height={size} alt="QR" className="rounded-[10px] border border-[#e6ece9] bg-white" />;
}
