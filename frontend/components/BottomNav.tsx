'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const items = [
  { href: '/', label: 'Home', icon: (a:boolean)=>(
    <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
    </svg>
  )},
  { href: '/search', label: 'Search', icon: ()=>(
    <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
  )},
  { href: '/post', label: 'Sell', fab: true },
  { href: '/chat', label: 'Chat', badge: true, icon: ()=>(
    <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
  )},
  { href: '/dashboard', label: 'Me', icon: ()=>(
    <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
  )},
];

export function BottomNav(){
  const pathname = usePathname();
  return (
    <nav className="lg:hidden fixed bottom-0 inset-x-0 z-50 bg-white/97 backdrop-blur border-t border-[#e4e9e7]" style={{paddingBottom:'max(0.75rem, env(safe-area-inset-bottom))'}}>
      <div className="max-w-[520px] mx-auto px-5 h-[64px] flex items-center justify-between text-[10.5px] font-[650] text-ccmuted">
        {items.map(it => {
          if (it.fab) return (
            <Link key={it.href} href={it.href} className="relative -top-[14px] flex flex-col items-center">
              <div className="w-[56px] h-[56px] rounded-[18px] bg-cc text-white flex items-center justify-center shadow-fab text-[26px] font-[700]">+</div>
              <div className="text-[10.5px] text-center mt-[4px] text-cc font-[750]">{it.label}</div>
            </Link>
          );
          const active = pathname === it.href;
          return (
            <Link key={it.href} href={it.href} className={`flex flex-col items-center gap-[3px] relative ${active ? 'text-ccink' : 'text-ccmuted'}`}>
              <div className="relative">
                {it.icon?.(active)}
                {it.badge && <span className="absolute -top-[2px] -right-[4px] w-[8px] h-[8px] bg-[#ff4d4f] rounded-full"></span>}
              </div>
              {it.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
