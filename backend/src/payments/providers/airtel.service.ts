import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class AirtelService {
  private log = new Logger(AirtelService.name);
  // Airtel Money Africa – Collections
  // ENV: AIRTEL_CLIENT_ID, AIRTEL_SECRET, AIRTEL_BASE_URL

  async pushPay(phone:string, amount:number, currency='UGX', reference:string){
    // 1. get token POST /auth/oauth2/token
    // 2. POST /merchant/v1/payments/
    this.log.log(`Airtel push ${reference} ${currency} ${amount} → ${phone}`);
    return { transaction:{ id: reference, status:'PENDING' } };
  }
}
