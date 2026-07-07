import { Controller, Post, Body, Get, Param, Req, Headers, HttpCode } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { PaymentsService } from './payments.service';
import { FlutterwaveService } from './providers/flutterwave.service';

@ApiTags('payments')
@Controller()
export class PaymentsController {
  constructor(
    private pay: PaymentsService,
    private fw: FlutterwaveService,
  ){}

  @Get('api/payments/pricing')
  pricing(){
    // ?country=UG|KE|TZ|RW
    return this.pay.getPricebook('UG');
  }

  @Post('api/payments/intent')
  @ApiOperation({ summary: 'Create MoMo / Airtel / Flutterwave intent – FEATURED / STORE / VERIFICATION ONLY – ChatCart never holds transaction funds' })
  create(@Body() dto:any){
    // dto: { product, productId, plan, amount, phone, email, provider?, country?, userId }
    return this.pay.createIntent({
      product: dto.product,
      productId: dto.productId,
      plan: dto.plan,
      amount: Number(dto.amount),
      currency: dto.currency || 'UGX',
      phone: dto.phone,
      email: dto.email,
      provider: dto.provider,
      country: dto.country || 'UG',
      userId: dto.userId || 'demo-user',
      meta: dto.meta
    });
  }

  @Get('api/payments/:reference/status')
  status(@Param('reference') ref:string){
    return this.pay.status(ref);
  }

  // --- Webhooks ---
  // MTN MoMo
  @Post('webhooks/momo')
  @HttpCode(200)
  momoHook(@Body() body:any){
    return this.pay.webhook('mtn_momo', body);
  }

  // Airtel
  @Post('webhooks/airtel')
  @HttpCode(200)
  airtelHook(@Body() body:any){
    return this.pay.webhook('airtel', body);
  }

  // Flutterwave
  @Post('webhooks/flutterwave')
  @HttpCode(200)
  flwHook(@Body() body:any, @Headers('verif-hash') sig:string){
    // if(!this.fw.verifyWebhookSignature(body, sig)) throw...
    return this.pay.webhook('flutterwave', body);
  }

  // internal fulfill (admin / cron fallback)
  @Post('api/payments/:reference/fulfill')
  fulfill(@Param('reference') ref:string){
    return this.pay.fulfill(ref);
  }
}
