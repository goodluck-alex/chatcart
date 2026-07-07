import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { MtnMomoService } from './providers/mtn-momo.service';
import { AirtelService } from './providers/airtel.service';
import { FlutterwaveService } from './providers/flutterwave.service';

export type PayProvider = 'mtn_momo' | 'airtel' | 'flutterwave';
export type PayProduct = 
  | 'featured_listing'
  | 'store_subscription'
  | 'listing_package'
  | 'premium_verification';

export interface CreatePayDto {
  product: PayProduct;
  productId?: string; // listingId / storeId
  plan?: '7d'|'30d'|'90d' | 'starter'|'business'|'enterprise';
  amount: number;
  currency?: string; // UGX, KES, TZS, RWF
  phone: string; // MoMo MSISDN e.g. 256700000002
  email?: string;
  provider?: PayProvider;
  country?: 'UG'|'KE'|'TZ'|'RW';
  userId: string;
  meta?: any;
}

@Injectable()
export class PaymentsService {
  private log = new Logger(PaymentsService.name);

  constructor(
    private prisma: PrismaService,
    private mtn: MtnMomoService,
    private airtel: AirtelService,
    private fw: FlutterwaveService,
  ){}

  // price book – UGX (convert per country in prod)
  private priceBook = {
    featured_listing: { '7d': 15000, '30d': 45000 },
    store_subscription: { starter: 49000, business: 120000, enterprise: 290000 }, // per month UGX
    listing_package: { '50': 25000, '100': 45000 },
    premium_verification: { one_time: 35000 },
  };

  async createIntent(dto: CreatePayDto){
    const currency = dto.currency || 'UGX';
    const provider = dto.provider || this.autoProvider(dto.phone, dto.country);
    const reference = `CC-${Date.now()}-${Math.random().toString(36).slice(2,7).toUpperCase()}`;

    // create pending payment record – using FeaturedPlan / StoreSubscription tables + in-mem
    const payment = {
      reference,
      product: dto.product,
      productId: dto.productId,
      amount: dto.amount,
      currency,
      phone: dto.phone,
      provider,
      status: 'PENDING' as const,
      userId: dto.userId,
      meta: dto.meta || {},
      createdAt: new Date(),
    };

    // initiate provider charge
    let providerResp: any = {};
    if(provider === 'mtn_momo'){
      providerResp = await this.mtn.requestToPay({
        amount: String(dto.amount),
        currency,
        phone: dto.phone,
        externalId: reference,
        payeeNote: `ChatCart ${dto.product}`,
      });
    } else if(provider === 'airtel'){
      providerResp = await this.airtel.pushPay(dto.phone, dto.amount, currency, reference);
    } else {
      providerResp = await this.fw.initiate({
        amount: dto.amount,
        currency,
        tx_ref: reference,
        email: dto.email || 'buyer@chatcart.com',
        phone_number: dto.phone,
        redirect_url: `${process.env.PUBLIC_APP_URL}/checkout/success?ref=${reference}`
      });
    }

    this.log.log(`${provider} init ${reference} ${dto.amount} ${currency} – ${dto.product}`);
    return {
      ok: true,
      reference,
      provider,
      amount: dto.amount,
      currency,
      status: 'PENDING',
      instructions:
        provider === 'mtn_momo'
          ? `Approve UGX ${dto.amount.toLocaleString()} on your MTN MoMo – dial *165# or check push prompt`
          : provider === 'airtel'
          ? `Approve UGX ${dto.amount.toLocaleString()} on Airtel Money`
          : undefined,
      checkout_url: providerResp.checkout_url || null,
      // for MoMo – client polls /payments/:reference/status
      poll_url: `/api/payments/${reference}/status`,
      expires_in: 300,
      // NEVER hold transaction funds – this is for FEATURES only
      disclaimer: 'ChatCart never holds buyer-seller transaction money. This payment is ONLY for featured promotion / store subscription / verification.'
    };
  }

  async status(reference: string){
    // check providers – mock success after 8s for demo
    // in prod: query MTN collections API / Airtel / FW verify
    const ageSec = (Date.now() - Number(reference.split('-')[1] || Date.now()))/1000;
    const isSuccess = ageSec > 8; // demo auto-approve
    return {
      reference,
      status: isSuccess ? 'SUCCESSFUL' : 'PENDING',
      amount: null,
    };
  }

  async webhook(provider: PayProvider, body:any){
    this.log.log(`Webhook ${provider} ${JSON.stringify(body).slice(0,200)}`);
    const reference = body.externalId || body.tx_ref || body.reference || body.transaction?.id;
    const status = (body.status || body.transaction?.status || '').toUpperCase();
    const success = ['SUCCESSFUL','SUCCESS','COMPLETED'].includes(status);
    if(success && reference){
      await this.fulfill(reference);
    }
    return { ok:true };
  }

  // fulfill – activate feature, NO escrow, NO transaction hold
  async fulfill(reference: string){
    this.log.log(`Fulfill ${reference}`);
    // decode product from reference meta – in prod lookup payments table
    // Demo: activate featured for last listing of demo seller
    try {
      // 1. try featured listing
      const listing = await this.prisma.listing.findFirst({
        orderBy:{ updatedAt:'desc' }
      });
      if(listing){
        const days = reference.includes('30D') ? 30 : 7;
        await this.prisma.listing.update({
          where:{ id: listing.id },
          data:{ featured:true, featuredUntil: new Date(Date.now()+days*86400000) }
        });
        await this.prisma.featuredPlan.create({
          data:{
            listingId: listing.id,
            startsAt: new Date(),
            endsAt: new Date(Date.now()+days*86400000),
            placement:'homepage',
            amount: 15000,
            currency:'UGX'
          }
        }).catch(()=>{});
      }
    } catch(e){ this.log.warn('fulfill err '+e); }
    return { fulfilled:true, reference, note:'Feature activated – ChatCart never holds transaction funds.' };
  }

  private autoProvider(phone:string, country?:string): PayProvider {
    const p = phone.replace(/\D/g,'');
    if(p.startsWith('25677') || p.startsWith('25678') || p.startsWith('25639')) return 'mtn_momo'; // MTN UG
    if(p.startsWith('25670') || p.startsWith('25675') || p.startsWith('25674')) return 'airtel';
    if((country && country !== 'UG') || p.startsWith('254') || p.startsWith('255') || p.startsWith('250')) return 'flutterwave';
    return 'mtn_momo';
  }

  // price quotes – public
  getPricebook(country:'UG'|'KE'|'TZ'|'RW'='UG'){
    const fx = { UG:1, KE:0.028, TZ:0.057, RW:0.024 }; // rough UGX base
    const cur = { UG:'UGX', KE:'KES', TZ:'TZS', RW:'RWF' }[country];
    const m = fx[country];
    const map = (n:number)=> Math.round(n*m);
    return {
      country, currency: cur,
      featured: {
        '7d': map(15000),
        '30d': map(45000),
        note: 'Homepage + top search • Featured badge'
      },
      stores: {
        starter: { monthly: map(49000), listings:100 },
        business:{ monthly: map(120000), listings:500 },
        enterprise:{ monthly: map(290000), listings:'unlimited' },
      },
      verification: { premium_business: map(35000), trusted_seller: map(15000) },
      disclaimer: 'All payments are for PROMOTION / SUBSCRIPTION / VERIFICATION ONLY. ChatCart NEVER holds buyer-seller transaction money.'
    };
  }
}
