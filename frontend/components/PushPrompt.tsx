'use client';
import { useEffect, useState } from 'react';
import { initFCM } from '@/lib/fcm';

export function PushPrompt(){
  const [show, setShow] = useState(false);
  useEffect(()=>{
    const dismissed = localStorage.getItem('cc_push_dismiss');
    if(!dismissed && 'Notification' in window && Notification.permission === 'default'){
      const t = setTimeout(()=>setShow(true), 4000);
      return ()=>clearTimeout(t);
    }
  },[]);
  if(!show) return null;
  return (
    <div className="fixed bottom-[78px] lg:bottom-5 left-3 right-3 lg:left-auto lg:right-5 lg:w-[360px] z-[55] bg-white rounded-[16px] shadow-cardh border border-[#dde8e2] p-[14px]">
      <div className="font-[700] text-[14px]">Get chat alerts instantly?</div>
      <div className="text-[12.5px] text-ccmuted mt-1">Enable push – new messages, saved search alerts, listing expiry.</div>
      <div className="flex gap-2 mt-3">
        <button onClick={async()=>{ await initFCM(); setShow(false); localStorage.setItem('cc_push_dismiss','1'); }} className="bg-cc text-white text-[12.5px] font-[700] px-3 py-[8px] rounded-[10px]">Enable notifications</button>
        <button onClick={()=>{ setShow(false); localStorage.setItem('cc_push_dismiss','1'); }} className="text-[12.5px] px-3 py-[8px]">Later</button>
      </div>
    </div>
  );
}
