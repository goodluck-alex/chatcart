'use client';

// ChatCart i18n – V1.1
// Locales: en, en-UG, lg, sw, sw-KE, rw, fr
// Countries: UG, KE, TZ, RW

export const COUNTRIES = {
  UG: { code:'UG', name:'Uganda', currency:'UGX', locale:'en-UG', flag:'🇺🇬', phone:'+256' },
  KE: { code:'KE', name:'Kenya',  currency:'KES', locale:'sw-KE', flag:'🇰🇪', phone:'+254' },
  TZ: { code:'TZ', name:'Tanzania', currency:'TZS', locale:'sw', flag:'🇹🇿', phone:'+255' },
  RW: { code:'RW', name:'Rwanda', currency:'RWF', locale:'rw', flag:'🇷🇼', phone:'+250' },
} as const;

export type CountryCode = keyof typeof COUNTRIES;
export type Locale = 'en'|'en-UG'|'lg'|'sw'|'sw-KE'|'rw'|'fr';

const dict: Record<string, Partial<Record<Locale,string>>> = {
  'search.placeholder': {
    en: 'Search cars, phones, property…',
    'en-UG': 'Search cars, phones, property…',
    lg: 'Noonya emotoka, essimu…',
    sw: 'Tafuta magari, simu, nyumba…',
    'sw-KE': 'Tafuta magari, simu…',
    rw: 'Shakisha imodoka…',
    fr: 'Rechercher…'
  },
  'nav.home': { en:'Home', lg:'Awaka', sw:'Nyumbani', rw:'Ahabanza', fr:'Accueil' },
  'nav.search': { en:'Search', lg:'Noonya', sw:'Tafuta', rw:'Shakisha', fr:'Rechercher' },
  'nav.sell': { en:'Sell', lg:'Tunda', sw:'Uza', rw:'Gurisha', fr:'Vendre' },
  'nav.chat': { en:'Chat', lg:'Yogera', sw:'Ongea', rw:'Vugana', fr:'Chat' },
  'nav.me': { en:'Me', lg:'Nze', sw:'Mimi', rw:'Njye', fr:'Moi' },
  'cta.chat_seller': { en:'Chat with seller', lg:'Yogera n’omutunzi', sw:'Ongea na muuzaji', rw:'Vugana n’umuguzi', fr:'Contacter' },
  'ai.assistant': { en:'AI Listing Assistant', lg:'Omuyambi wa AI', sw:'Msaidizi wa AI', rw:'Umufasha wa AI', fr:'Assistant IA' },
};

let currentLocale: Locale = (typeof window !== 'undefined' && localStorage.getItem('cc_locale') as Locale) || 'en';
let currentCountry: CountryCode = (typeof window !== 'undefined' && localStorage.getItem('cc_country') as CountryCode) || 'UG';

export function setLocale(l: Locale){ currentLocale = l; if(typeof window!=='undefined') localStorage.setItem('cc_locale', l); }
export function getLocale(): Locale { return currentLocale; }
export function setCountry(c: CountryCode){ currentCountry = c; if(typeof window!=='undefined') localStorage.setItem('cc_country', c); }
export function getCountry(): CountryCode { return currentCountry; }

export function t(key: string, locale: Locale = getLocale()){
  const d = dict[key];
  if(!d) return key;
  return d[locale] || d[locale.split('-')[0] as Locale] || d.en || key;
}

export function formatPrice(n:number, country: CountryCode = getCountry()){
  const cfg = COUNTRIES[country];
  try {
    return new Intl.NumberFormat(cfg.locale, { style:'currency', currency: cfg.currency, maximumFractionDigits:0 }).format(n);
  } catch { return `${cfg.currency} ${n.toLocaleString()}`; }
}

// React hook
import { useState, useEffect } from 'react';
export function useI18n(){
  const [locale, _setLocale] = useState<Locale>(getLocale());
  const [country, _setCountry] = useState<CountryCode>(getCountry());
  const setL = (l:Locale)=>{ setLocale(l); _setLocale(l); if(typeof window!=='undefined') window.location.reload(); };
  const setC = (c:CountryCode)=>{ setCountry(c); _setCountry(c); if(typeof window!=='undefined') window.location.reload(); };
  return {
    locale, country,
    setLocale: setL,
    setCountry: setC,
    t: (k:string)=> t(k, locale),
    formatPrice: (n:number)=> formatPrice(n, country),
    countries: COUNTRIES
  };
}
