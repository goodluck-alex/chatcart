'use client';
import Link from 'next/link';
import { useState } from 'react';

export function ListingCard(props: {
  title: string; price: string; city: string; image: string; slug: string;
  featured?: boolean; store?: string; verified?: boolean; timeAgo?: string; views?: number;
}) {
  const [fav, setFav] = useState(false);
  return (
    <article className="group bg-white rounded-[20px] border border-[#e6ece9] shadow-[0_2px_14px_rgba(16,40,36,.07)] hover:shadow-[0_10px_30px_rgba(16,40,36,.10)] hover:-translate-y-[2px] transition-all overflow-hidden flex flex-col">
      <Link href={`/listings/${props.slug}`} className="relative block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={props.image} alt={props.title} className="w-full aspect-[4/3] object-cover group-hover:scale-[1.015] transition duration-500" loading="lazy" />
        <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/15 to-transparent pointer-events-none" />
        {props.featured && (
          <span className="absolute left-[10px] top-[10px] bg-[#ffd23f] text-[#122423] text-[10.5px] font-extrabold tracking-wide px-[9px] py-[4px] rounded-full shadow">FEATURED</span>
        )}
        <span className="absolute left-[10px] bottom-[10px] text-[10.5px] font-semibold bg-black/55 text-white px-[8px] py-[3px] rounded-full">
          {props.city} • {props.timeAgo || '2h'}
        </span>
      </Link>
      <button
        onClick={(e)=>{e.preventDefault(); setFav(!fav)}}
        className={`absolute right-[18px] mt-[10px] mr-[-6px] w-[34px] h-[34px] rounded-full backdrop-blur bg-white/95 shadow border border-black/[0.045] flex items-center justify-center transition ${fav ? 'text-[#e5484d]' : 'text-[#42504d] hover:text-[#e5484d]'}`}
        aria-label="save"
      >
        {fav ? '♥' : '♡'}
      </button>

      <div className="p-[12px] sm:p-[13px] flex-1 flex flex-col">
        <Link href={`/listings/${props.slug}`} className="text-[14px] font-[600] leading-snug line-clamp-2 min-h-[40px] text-[#122423] hover:text-[#00b14f]">
          {props.title}
        </Link>
        <div className="mt-[7px] text-[17px] font-[800] tracking-[-0.011em] text-[#122423]">{props.price}</div>
        <div className="mt-auto pt-[8px] flex items-center justify-between text-[11.5px] text-[#687774]">
          <span>{props.city} • {props.timeAgo || '2h ago'}</span>
          <span>👁 {props.views ?? 120}</span>
        </div>
        {props.store && (
          <div className="mt-[7px] text-[11.5px] text-[#32413e] truncate">
            {props.store} {props.verified && <span className="text-[#1a73e8] font-[700]">✓</span>}
          </div>
        )}
      </div>
    </article>
  );
}

// Tailwind helpers
// Add to globals.css:
// .line-clamp-2 { display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden }
