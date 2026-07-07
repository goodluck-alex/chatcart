import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class MtnMomoService {
  private log = new Logger(MtnMomoService.name);
  // MTN MoMo Collections API – Uganda
  // Docs: https://momodeveloper.mtn.com/
  // ENV: MOMO_BASE_URL, MOMO_SUBSCRIPTION_KEY, MOMO_API_USER, MOMO_API_KEY
  // Flow: POST /collection/v1_0/requesttopay → 202 → GET /requesttopay/{ref}

  async getToken(): Promise<string> {
    // const res = await fetch(`${process.env.MOMO_BASE_URL}/collection/token/`, { method:'POST', headers:{ 'Ocp-Apim-Subscription-Key':process.env.MOMO_SUBSCRIPTION_KEY!, Authorization: 'Basic '+Buffer.from(`${process.env.MOMO_API_USER}:${process.env.MOMO_API_KEY}`).toString('base64') }})
    // return (await res.json()).access_token
    return 'mock_momo_token_'+Date.now();
  }

  async requestToPay(opts:{amount:string; currency:string; phone:string; externalId:string; payeeNote?:string}){
    const token = await this.getToken();
    const partyId = opts.phone.replace(/^\+?0?/, '').replace(/^256/, '');
    // await fetch(`${base}/collection/v1_0/requesttopay`, { method:'POST', headers:{ 'X-Reference-Id': opts.externalId, 'X-Target-Environment':'mtnuganda', Authorization:`Bearer ${token}`, 'Ocp-Apim-Subscription-Key':... }, body: JSON.stringify({ amount:opts.amount, currency:opts.currency, externalId:opts.externalId, payer:{partyIdType:'MSISDN', partyId}, payerMessage: opts.payeeNote, payeeNote: opts.payeeNote })})
    this.log.log(`MoMo R2P ${opts.externalId} ${opts.currency} ${opts.amount} → ${partyId} token=${token.slice(0,8)}…`);
    return { referenceId: opts.externalId, status: 'PENDING' };
  }

  async status(referenceId:string){
    // GET /collection/v1_0/requesttopay/{referenceId}
    return { status: 'SUCCESSFUL', financialTransactionId: 'MOMO'+Date.now() };
  }
}
