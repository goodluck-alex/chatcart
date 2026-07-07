'use client';
import Link from 'next/link';

const categories = [
  { icon:'🚗', name:'Vehicles', count:'12.4k', slug:'vehicles' },
  { icon:'🏠', name:'Property', count:'3.1k', slug:'property' },
  { icon:'📱', name:'Phones', count:'8.7k', slug:'mobile-phones' },
  { icon:'💻', name:'Tech', count:'5.2k', slug:'electronics' },
  { icon:'🛋️', name:'Home', count:'2.9k', slug:'home-furniture' },
  { icon:'👗', name:'Fashion', count:'4.5k', slug:'fashion' },
  { icon:'💼', name:'Jobs', count:'1.2k', slug:'jobs' },
  { icon:'🌾', name:'Agro', count:'940', slug:'agriculture' },
  { icon:'🛠️', name:'Services', count:'2.1k', slug:'professional-services' },
  { icon:'🐄', name:'Livestock', count:'650', slug:'livestock' },
  { icon:'🚜', name:'Machinery', count:'410', slug:'machinery' },
  { icon:'🎁', name:'Free', count:'180', slug:'free-items' },
];

export function CategoryRail(){
  return (
    <div className="no-scrollbar overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
      <div className="flex gap-[11px] sm:grid sm:grid-cols-6 lg:grid-cols-12 sm:gap-[12px] min-w-max sm:min-w-0">
        {categories.map(c=>(
          <Link key={c.slug} href={`/search?category=${c.slug}`} className="shrink-0 w-[86px] sm:w-auto group">
            <div className="w-[68px] h-[68px] sm:w-full sm:h-auto sm:aspect-square mx-auto rounded-[18px] bg-white border border-[#e3e9e6] shadow-card flex flex-col items-center justify-center sm:py-[14px] group-hover:border-cc/35 group-hover:shadow-cardh transition">
              <div className="text-[24px] leading-none">{c.icon}</div>
              <div className="text-[11.5px] sm:text-[12.5px] font-[700] mt-[6px] text-ccink">{c.name}</div>
              <div className="text-[10px] text-ccmuted hidden sm:block">{c.count}</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
