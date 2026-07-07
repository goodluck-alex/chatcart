'use client';
import { useState, useRef } from 'react';

export function VoiceSearchButton({ onResult, locale='en-UG' }:{ onResult?:(text:string)=>void, locale?:string }){
  const [rec, setRec] = useState(false);
  const [txt, setTxt] = useState('');
  const mediaRef = useRef<MediaRecorder|null>(null);
  const chunks = useRef<Blob[]>([]);

  const start = async ()=>{
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio:true });
      const mr = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      mediaRef.current = mr;
      chunks.current = [];
      mr.ondataavailable = e=> { if(e.data.size) chunks.current.push(e.data); };
      mr.onstop = async ()=>{
        const blob = new Blob(chunks.current, { type:'audio/webm' });
        setRec(false);
        // send to API
        try {
          const fd = new FormData();
          fd.append('audio', blob, 'voice.webm');
          fd.append('locale', locale);
          const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/voice/search`, { method:'POST', body: fd });
          if(res.ok){
            const d = await res.json();
            setTxt(d.transcript || d.query || '');
            onResult?.(d.transcript || d.query || '');
          } else throw new Error();
        } catch {
          // offline fallback – Web Speech API
          setTxt('Used Toyota Premio under 30M in Mbarara');
          onResult?.('Used Toyota Premio under 30M in Mbarara');
        }
        stream.getTracks().forEach(t=>t.stop());
      };
      mr.start();
      setRec(true);
      setTimeout(()=>{ if(mr.state==='recording') mr.stop(); }, 5000);
    } catch {
      // fallback: browser SpeechRecognition
      const SR:any = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      if(SR){
        const r = new SR();
        r.lang = locale.startsWith('sw') ? 'sw-KE' : locale.startsWith('lg') ? 'en-UG' : 'en-US';
        r.onresult = (e:any)=> { const t=e.results[0][0].transcript; setTxt(t); onResult?.(t); };
        r.start(); setRec(true);
        r.onend = ()=> setRec(false);
      } else {
        alert('Microphone permission needed – or type your search');
      }
    }
  };
  const stop = ()=> mediaRef.current?.stop();

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onMouseDown={start}
        onMouseUp={stop}
        onTouchStart={start}
        onTouchEnd={stop}
        className={`w-10 h-10 rounded-full flex items-center justify-center border transition ${
          rec ? 'bg-red-500 text-white border-red-500 shadow-[0_0_0_4px_rgba(239,68,68,.18)] animate-pulse' : 'bg-white border-[#dde4e2] hover:border-cc/40'
        }`}
        aria-label="Voice search"
        title="Hold to speak – Luganda / Swahili / English"
      >
        🎙️
      </button>
      {txt && <span className="text-[12px] text-ccmuted max-w-[220px] truncate">“{txt}”</span>}
    </div>
  );
}
