'use client';
import { useEffect, useState, useRef } from 'react';
import { useChat, loadThreads, type ChatMsg } from '@/lib/useChat';

type Thread = { id:string; listing?:{title:string}; buyer?:any; seller?:any; name?:string; item?:string; last?:string; avatar?:string; unread?:number; verified?:boolean };

const mockThreads = [
  { id:'demo-t1', name:'Ivan M.', item:'Toyota Premio 2015', last:'Yes sir, in Mbarara. Duty paid.', time:'2m', unread:2, avatar:'https://i.pravatar.cc/60?img=59' },
  { id:'demo-t2', name:'Goodlex Store', item:'iPhone 14 Pro', last:'Still available, boxed.', time:'1h', unread:0, avatar:'https://i.pravatar.cc/60?img=32', verified:true },
  { id:'demo-t3', name:'Sarah K.', item:'2BR Ntinda Apartment', last:'Viewing Saturday 10am?', time:'3h', unread:0, avatar:'https://i.pravatar.cc/60?img=5' },
];

const seedMessages: ChatMsg[] = [
  { threadId:'demo-t1', senderId:'seller', text:'Hi, is Premio still available on ChatCart?', createdAt: new Date(Date.now()-600000).toISOString() },
  { threadId:'demo-t1', senderId:'me', text:'Yes sir, in Mbarara. Duty paid, logbook ready.', createdAt: new Date(Date.now()-540000).toISOString(), readAt: new Date().toISOString() },
  { threadId:'demo-t1', senderId:'seller', text:'Can I inspect tomorrow morning?', createdAt: new Date(Date.now()-300000).toISOString() },
  { threadId:'demo-t1', senderId:'me', text:'Sure, call me 0700 000 002. I’ll share pin.', createdAt: new Date(Date.now()-120000).toISOString(), readAt: new Date().toISOString() },
];

export default function ChatPage(){
  const userId = 'demo-me'; // TODO: from auth
  const [threads, setThreads] = useState<any[]>(mockThreads);
  const [active, setActive] = useState<string>(mockThreads[0].id);
  const [input, setInput] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  const { messages, setMessages, send, sendTyping, typingUsers, connected } = useChat(
    active?.startsWith('demo-') ? null : active,
    userId
  );

  // load real threads
  useEffect(()=>{
    loadThreads(userId).then((t:any)=>{
      if(Array.isArray(t) && t.length){
        const mapped = t.map((th:any)=>({
          id: th.id,
          name: th.buyerId === userId ? th.seller?.name || 'Seller' : th.buyer?.name || 'Buyer',
          item: th.listing?.title || 'Listing',
          last: th.messages?.[0]?.text || 'Tap to open',
          time: 'now',
          unread: th.buyerId === userId ? th.buyerUnread : th.sellerUnread,
          avatar: `https://i.pravatar.cc/60?u=${th.id}`,
          verified: false
        }));
        setThreads(mapped);
        setActive(mapped[0]?.id || active);
      }
    }).catch(()=>{});
    // eslint-disable-next-line
  }, []);

  // seed demo messages when on demo thread
  useEffect(()=>{
    if(active?.startsWith('demo-')){
      setMessages(seedMessages.filter(m=>m.threadId===active));
    } else {
      setMessages([]);
    }
  }, [active, setMessages]);

  useEffect(()=>{ endRef.current?.scrollIntoView({ behavior:'smooth' }); }, [messages]);

  const currentThread = threads.find(t=>t.id===active);
  const isDemo = active?.startsWith('demo-');

  const handleSend = async ()=>{
    const text = input.trim();
    if(!text) return;
    setInput('');
    if(isDemo){
      // local echo
      setMessages((m: any)=> [...m, { threadId: active, senderId: 'me', text, createdAt: new Date().toISOString() }]);
      setTimeout(()=>{
        setMessages((m:any)=> [...m, { threadId: active, senderId: 'seller', text: 'Thanks! Got your message on ChatCart ✅', createdAt: new Date().toISOString() }]);
      }, 900);
    } else {
      await send(text);
    }
  };

  return (
    <div className="max-w-[1220px] mx-auto px-0 sm:px-6 py-0 sm:py-6">
      <div className="bg-white sm:rounded-[22px] border-y sm:border border-[#e6ece9] shadow-card sm:shadow-card min-h-[calc(100vh-142px)] sm:min-h-[720px] grid lg:grid-cols-[340px_1fr] overflow-hidden">
        {/* threads */}
        <div className={`${active ? 'hidden lg:flex' : 'flex'} border-r border-[#eef2f0] flex-col`}>
          <div className="px-[16px] pt-[16px] pb-[12px] border-b border-[#eef2f0]">
            <div className="flex items-center justify-between">
              <div className="text-[18px] font-[800]">Messages</div>
              <div className={`text-[10px] px-2 py-1 rounded-full ${connected ? 'bg-ccmint text-[#0a6a3b]' : 'bg-gray-100 text-ccmuted'}`}>{connected ? 'live' : 'offline'}</div>
            </div>
            <input placeholder="Search chats…" className="mt-[10px] w-full bg-[#f4f6f5] rounded-[12px] px-3 py-[9px] text-[13.5px] outline-none focus:ring-2 focus:ring-cc/25" />
          </div>
          <div className="flex-1 overflow-y-auto">
            {threads.map((t:any)=>(
              <button key={t.id} onClick={()=>setActive(t.id)} className={`w-full text-left px-[14px] py-[13px] flex gap-[11px] border-b border-[#f3f6f5] hover:bg-[#f9fafa] ${active===t.id ? 'bg-ccmint/60' : ''}`}>
                <img src={t.avatar} className="w-12 h-12 rounded-[14px] object-cover" alt="" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="font-[700] text-[14px] truncate">{t.name} {t.verified && <span className="text-[#1a73e8]">✓</span>}</div>
                    <div className="text-[11px] text-ccmuted shrink-0">{t.time || 'now'}</div>
                  </div>
                  <div className="text-[12px] text-ccmuted truncate">{t.item}</div>
                  <div className="text-[13px] text-[#3a4946] truncate">{t.last}</div>
                </div>
                {t.unread>0 && <div className="bg-cc text-white text-[11px] font-[700] min-w-[20px] h-[20px] rounded-full flex items-center justify-center px-[6px] self-center">{t.unread}</div>}
              </button>
            ))}
          </div>
          <div className="p-3 text-[11px] text-ccmuted border-t">Socket.IO • {connected ? 'wss://api.chatcart.com/chat' : 'reconnecting…'} • FCM fallback</div>
        </div>

        {/* chat pane */}
        <div className={`${active ? 'flex' : 'hidden lg:flex'} flex-col min-h-[calc(100vh-126px)] sm:min-h-0`}>
          {/* header */}
          <div className="px-[14px] sm:px-[18px] h-[62px] border-b border-[#eef2f0] flex items-center gap-3">
            <button onClick={()=>setActive('')} className="lg:hidden text-[13px] px-2 py-1 rounded-lg border">←</button>
            <img src={currentThread?.avatar || 'https://i.pravatar.cc/60?img=59'} className="w-10 h-10 rounded-[12px]" alt="" />
            <div className="flex-1 min-w-0">
              <div className="font-[700] text-[14.5px]">{currentThread?.name || 'Chat'} <span className="text-[10px] bg-[#e7f0ff] text-[#1a5fff] px-[6px] py-[1px] rounded-full ml-1">Trust 84</span></div>
              <div className="text-[11.5px] text-ccmuted truncate">{currentThread?.item || 'Listing'} • usually replies ~18 min • {connected ? 'online' : 'offline'}</div>
            </div>
            <a href="tel:+256700000002" className="text-[12px] font-[600] px-3 py-[7px] rounded-[11px] border hidden sm:inline">Call</a>
            <a href={`https://wa.me/256700000002?text=${encodeURIComponent('Hi from ChatCart – '+ (currentThread?.item||''))}`} target="_blank" className="text-[12px] font-[600] px-3 py-[7px] rounded-[11px] bg-[#25D366] text-white">WhatsApp</a>
          </div>

          {/* messages */}
          <div className="flex-1 overflow-y-auto bg-[#f7f9f8] px-[14px] sm:px-[20px] py-5 space-y-[10px]">
            {messages.map((m, i)=>{
              const me = m.senderId === 'me' || m.senderId === userId;
              return (
                <div key={m.id || i} className={`flex ${me ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[78%] rounded-[16px] px-[13px] py-[9px] text-[13.5px] leading-relaxed shadow-sm ${me ? 'bg-cc text-white rounded-br-[6px]' : 'bg-white border border-[#e6ece9] rounded-bl-[6px]'}`}>
                    {m.imageUrl && <img src={m.imageUrl} className="rounded-[10px] mb-1 max-w-[240px]" alt="" />}
                    {m.text}
                    <div className={`text-[10.5px] mt-[3px] ${me ? 'text-white/80' : 'text-ccmuted'} flex items-center gap-1 justify-end`}>
                      {m.createdAt ? new Date(m.createdAt).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}) : ''}
                      {me && (m.readAt ? ' ✓✓' : ' ✓')}
                    </div>
                  </div>
                </div>
              );
            })}
            {typingUsers.length > 0 && <div className="text-[12px] text-ccmuted">typing…</div>}
            <div ref={endRef} />
          </div>

          {/* composer */}
          <div className="border-t border-[#e6ece9] bg-white px-[12px] sm:px-[16px] py-[10px]" style={{ paddingBottom: 'max(10px, env(safe-area-inset-bottom))' }}>
            <div className="flex items-end gap-[8px]">
              <label className="p-[10px] rounded-[12px] border text-ccmuted cursor-pointer">📎
                <input type="file" accept="image/*" className="hidden" onChange={e=>{/* upload to /api/upload then send(imageUrl) */}} />
              </label>
              <button className="p-[10px] rounded-[12px] border text-ccmuted" title="voice note (hold)">🎤</button>
              <input
                value={input}
                onChange={e=>{ setInput(e.target.value); sendTyping(); }}
                onKeyDown={e=>{ if(e.key==='Enter' && !e.shiftKey){ e.preventDefault(); handleSend(); }}}
                placeholder="Type a message…"
                className="flex-1 bg-[#f4f6f5] rounded-[14px] px-[14px] py-[11px] text-[14px] outline-none focus:ring-2 focus:ring-cc/20"
              />
              <button onClick={handleSend} className="bg-cc text-white font-[700] text-[13.5px] px-[16px] py-[11px] rounded-[13px]">Send</button>
            </div>
            <div className="text-[10.5px] text-ccmuted mt-[6px] px-1">
              Socket.IO real-time • images • voice notes • read receipts • FCM push fallback • E2E planned
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
