import { Injectable } from '@nestjs/common';
// Multi-language – V1.1
// Locales: en (default), lg (Luganda), sw (Swahili), rw, ach, fr
// Countries: UG, KE, TZ, RW
// Currency auto: UGX, KES, TZS, RWF

export type Locale = 'en'|'en-UG'|'lg'|'sw'|'sw-KE'|'rw'|'fr';
export type CountryCode = 'UG'|'KE'|'TZ'|'RW';

export const COUNTRIES = {
  UG: { name:'Uganda', currency:'UGX', locale:'en-UG', phone:'+256', flag:'🇺🇬', cities:['Kampala','Mbarara','Gulu','Jinja','Entebbe'] },
  KE: { name:'Kenya', currency:'KES', locale:'sw-KE', phone:'+254', flag:'🇰🇪', cities:['Nairobi','Mombasa','Kisumu','Nakuru'] },
  TZ: { name:'Tanzania', currency:'TZS', locale:'sw', phone:'+255', flag:'🇹🇿', cities:['Dar es Salaam','Arusha','Mwanza'] },
  RW: { name:'Rwanda', currency:'RWF', locale:'rw', phone:'+250', flag:'🇷🇼', cities:['Kigali','Butare'] },
} as const;

@Injectable()
export class I18nService {
  detectLocale(acceptLanguage?: string, country?: CountryCode): Locale {
    const al = (acceptLanguage||'').toLowerCase();
    if(al.includes('lg')) return 'lg';
    if(al.includes('sw')) return country==='KE' ? 'sw-KE' : 'sw';
    if(al.includes('rw')||al.includes('kinyarwanda')) return 'rw';
    if(al.includes('fr')) return 'fr';
    return (country && COUNTRIES[country]?.locale as Locale) || 'en';
  }
  countryConfig(code: CountryCode = 'UG'){ return COUNTRIES[code] || COUNTRIES.UG; }
  formatPrice(amount:number, country:CountryCode='UG'){
    const c = this.countryConfig(country);
    try { return new Intl.NumberFormat(c.locale.replace('_','-'), { style:'currency', currency:c.currency, maximumFractionDigits:0 }).format(amount); }
    catch { return `${c.currency} ${amount.toLocaleString()}`; }
  }
  // minimal t() – in prod use i18next JSON files
  t(key:string, locale:Locale='en'){
    const dict:any = {
      'search.placeholder': {
        en: 'Search cars, phones, property…',
        lg: 'Noonya emotoka, essimu…',
        sw: 'Tafuta magari, simu…',
        rw: 'Shakisha imodoka…'
      },
      'chat.seller': { en:'Chat with seller', lg:'Yogera n’omutunzi', sw:'Ongea na muuzaji', rw:'Vugana n’umuguzi' },
      'post.sell': { en:'+ Sell', lg:'+ Tunda', sw:'+ Uza', rw:'+ Gurisha' }
    };
    return dict[key]?.[locale.split('-')[0]] || dict[key]?.en || key;
  }
}
