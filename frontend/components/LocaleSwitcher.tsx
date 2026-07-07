'use client';
import { useI18n, COUNTRIES } from '@/lib/i18n';

export function LocaleSwitcher({ compact=false }: {compact?: boolean}){
  const { locale, country, setLocale, setCountry, t } = useI18n();
  return (
    <div className="flex items-center gap-2 text-[12px]">
      <select
        value={country}
        onChange={e=>setCountry(e.target.value as any)}
        className="bg-white/[0.08] lg:bg-white border border-[#dde4e2] lg:border-[#dde4e2] rounded-[10px] px-2 py-[6px] text-[12px] outline-none"
        aria-label="Country"
      >
        {Object.entries(COUNTRIES).map(([code,c])=>(
          <option key={code} value={code}>{c.flag} {compact ? code : c.name}</option>
        ))}
      </select>
      <select
        value={locale}
        onChange={e=>setLocale(e.target.value as any)}
        className="bg-white border border-[#dde4e2] rounded-[10px] px-2 py-[6px] text-[12px] outline-none hidden sm:block"
        aria-label="Language"
      >
        <option value="en">EN</option>
        <option value="lg">Luganda</option>
        <option value="sw">Kiswahili</option>
        <option value="sw-KE">SW-KE</option>
        <option value="rw">Kinyarwanda</option>
        <option value="fr">FR</option>
      </select>
    </div>
  );
}
