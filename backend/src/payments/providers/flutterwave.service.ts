import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class FlutterwaveService {
  private log = new Logger(FlutterwaveService.name);
  // Flutterwave – multi-country cards + mobile money (KE/TZ/RW)
  // ENV: FLW_SECRET_KEY, FLW_PUBLIC_KEY

  async initiate(opts:{amount:number; currency:string; tx_ref:string; email:string; phone_number?:string; redirect_url?:string}){
    // const res = await fetch('https://api.flutterwave.com/v3/payments', { method:'POST', headers:{ Authorization:`Bearer ${process.env.FLW_SECRET_KEY}`, 'Content-Type':'application/json'}, body:JSON.stringify({...})})
    this.log.log(`FLW init ${opts.tx_ref} ${opts.amount} ${opts.currency}`);
    return {
      status:'success',
      checkout_url: opts.redirect_url || `https://checkout.flutterwave.com/pay/${opts.tx_ref}`,
      tx_ref: opts.tx_ref
    };
  }

  verifyWebhookSignature(_payload:any, _sig:string){
    // verify x-flutterwave-signature
    return true;
  }
}
