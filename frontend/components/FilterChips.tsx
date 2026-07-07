'use client';
import { useState } from 'react';

const chips = ['For you','Nearby','Under 1M','Verified stores','New today','Vehicles','Property'];

export function FilterChips(){
  const [active, setActive] = useState('For you');
  return (
    <div className="flex gap-[8px] overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0 text-[12.5px] font-[600]">
      {chips.map(c => (
        <button
          key={c}
          onClick={()=>setActive(c)}
          className={`whitespace-nowrap px-[14px] py-[8px] rounded-full transition border ${
            active===c
              ? 'bg-ccink text-white border-ccink'
              : 'bg-white border-[#dde4e2] text-ccink hover:border-cc/30'
          }`}
        >
          {c}
        </button>
      ))}
    </div>
  );
}
