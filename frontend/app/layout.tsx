import './globals.css';
import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import { BottomNav } from '@/components/BottomNav';
import { PWA } from '@/components/PWA';
import { PushPrompt } from '@/components/PushPrompt';

export const metadata: Metadata = {
  title: 'ChatCart – Buy & Sell in Uganda | AI Classifieds',
  description: 'ChatCart connects buyers and sellers directly. Buy, sell, rent, book, hire – Kampala, Mbarara & all Uganda. AI-powered, trusted.',
  metadataBase: new URL('https://chatcart.com'),
  manifest: '/manifest.json',
  openGraph: {
    title: 'ChatCart – Next-gen classifieds',
    description: 'AI-powered classifieds. Direct buyer ↔ seller.',
    url: 'https://chatcart.com',
    siteName: 'ChatCart',
    type: 'website',
    images: [{ url: '/og.png', width: 1200, height: 630 }]
  },
  twitter: { card: 'summary_large_image' },
  applicationName: 'ChatCart',
  appleWebApp: { capable: true, statusBarStyle: 'black-translucent', title: 'ChatCart' },
};

export const viewport: Viewport = {
  themeColor: '#0b1b1a',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {/* App header – modern */}
        <header className="sticky top-0 z-40 bg-ccdark text-white border-b border-white/5">
          <div className="max-w-[1220px] mx-auto px-4 sm:px-6">
            <div className="h-[62px] sm:h-[68px] flex items-center gap-3">
              <Link href="/" className="flex items-center gap-[10px] min-w-0">
                <div className="w-9 h-9 rounded-[12px] bg-cc flex items-center justify-center font-[800] text-[17px]">C</div>
                <div className="leading-tight hidden xs:block sm:block">
                  <div className="text-[19px] font-[800] tracking-[-0.015em]"><span className="text-cc">Chat</span>Cart</div>
                  <div className="text-[10px] text-white/55 -mt-[2px] hidden sm:block">UG • AI classifieds</div>
                </div>
              </Link>

              <div className="hidden lg:flex flex-1 justify-center">
                <form action="/search" className="w-full max-w-[640px] relative">
                  <input name="q" className="w-full bg-white/[0.09] border border-white/[0.10] focus:border-cc/50 rounded-[16px] pl-11 pr-[115px] py-[12px] text-[14px] placeholder-white/50 outline-none text-white" placeholder="Search: Used Toyota Premio under 30M in Mbarara" />
                  <svg className="absolute left-3.5 top-[13px] w-[18px] h-[18px] text-white/50" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
                  <button type="submit" className="absolute right-[6px] top-[6px] bg-cc text-white text-[13px] font-[700] px-4 py-[7px] rounded-[11px]">AI Find</button>
                </form>
              </div>

              <div className="flex items-center gap-2 sm:gap-3 ml-auto">
                <button className="hidden sm:flex items-center gap-1.5 text-[13px] text-white/85 bg-white/[0.07] hover:bg-white/[0.12] px-3 py-[7px] rounded-full border border-white/[0.08]">
                  📍 Kampala ▾
                </button>
                <Link href="/chat" className="w-9 h-9 rounded-full bg-white/[0.08] hover:bg-white/[0.14] flex items-center justify-center relative">
                  <svg width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
                  <span className="absolute top-[7px] right-[8px] w-[7px] h-[7px] bg-ccyellow rounded-full"></span>
                </Link>
                <Link href="/auth" className="w-9 h-9 rounded-full overflow-hidden ring-2 ring-white/[0.15]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="https://i.pravatar.cc/60?img=13" className="w-full h-full object-cover" alt="me" />
                </Link>
                <Link href="/post" className="hidden md:inline-flex bg-ccyellow text-ccdark font-[800] text-[13.5px] px-4 py-[9px] rounded-[12px]">+ Sell</Link>
              </div>
            </div>

            {/* mobile search */}
            <div className="lg:hidden pb-[13px] -mt-[2px]">
              <form action="/search" className="relative">
                <input name="q" className="w-full bg-white/[0.09] border border-white/[0.11] rounded-[15px] pl-10 pr-10 py-[11px] text-[14px] placeholder-white/55 outline-none text-white" placeholder="Search cars, phones, property…" />
                <svg className="absolute left-3 top-[12px] w-[17px] h-[17px] text-white/50" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
                <span className="absolute right-[8px] top-[7px] text-[11px] font-[700] text-cc bg-ccmint px-[10px] py-[5px] rounded-[9px]">AI</span>
              </form>
            </div>
          </div>
        </header>

        <main className="min-h-screen pb-24 lg:pb-0">{children}</main>

        <footer className="hidden lg:block bg-white border-t mt-12">
          <div className="max-w-[1220px] mx-auto px-4 sm:px-6 py-10 text-sm text-[#4b5e5a] grid md:grid-cols-4 gap-8">
            <div>
              <div className="text-xl font-[800] text-ccink mb-2"><span className="text-cc">Chat</span>Cart</div>
              <p>AI-powered classifieds. Connect buyers & sellers directly. Uganda first.</p>
              <p className="text-[11px] text-ccmuted mt-3">Never hold funds • SEO-first • OSM maps • FCM</p>
            </div>
            <div><div className="font-[700] mb-2">Categories</div><ul className="space-y-1 text-[13px]"><li>Vehicles</li><li>Property</li><li>Electronics</li><li>Jobs</li></ul></div>
            <div><div className="font-[700] mb-2">Business</div><ul className="space-y-1 text-[13px]"><li>Open a Store</li><li>Featured Listings</li><li>Premium Verification</li></ul></div>
            <div><div className="font-[700] mb-2">Trust & Safety</div><ul className="space-y-1 text-[13px]"><li>Trust Score</li><li>Report</li><li>Safety Tips</li></ul></div>
          </div>
          <div className="text-center text-[11px] text-[#98a6a3] py-4 border-t">© 2025-2026 ChatCart Ltd • chatcart.com • Not a payment gateway • UG</div>
        </footer>

        <BottomNav />
        <PushPrompt />
        <PWA />
      </body>
    </html>
  );
}
