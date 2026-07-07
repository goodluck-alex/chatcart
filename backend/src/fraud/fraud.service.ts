import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';

// ChatCart AI Fraud v2 – heuristic + ML-score hybrid
// No PII training – uses listing text, images meta, user trust, velocity
// Output: risk 0..1, verdict: OK | REVIEW | BLOCK, reasons[]

type Signals = {
  text: string;
  price?: number;
  marketAvg?: number;
  images?: number;
  accountAgeDays?: number;
  verifiedPhone?: boolean;
  verifiedEmail?: boolean;
  trustScore?: number;
  userReports?: number;
  ipRisk?: number;
  velocity24h?: number; // listings posted last 24h
};

@Injectable()
export class FraudService {
  private log = new Logger(FraudService.name);

  score(s: Signals){
    let risk = 0;
    const reasons:string[] = [];

    const t = (s.text||'').toLowerCase();

    // 1. advance-fee / escrow scam language
    const advance = /(western union|moneygram|send.*deposit|pay.*before|overseas agent|custom.*fee|clearance fee|send.*half)/i;
    if(advance.test(t)){ risk += 0.35; reasons.push('advance_fee_language'); }

    // 2. too-good-to-be-true pricing
    if(s.price && s.marketAvg && s.price < s.marketAvg*0.45){
      risk += 0.25; reasons.push('price_far_below_market');
    }

    // 3. urgency / pressure
    if(/(urgent|must sell today|leaving country|first come|act fast|today only)/i.test(t)){
      risk += 0.12; reasons.push('urgency_pressure');
    }

    // 4. low quality / copy-paste
    if((s.text||'').length < 45){ risk += 0.10; reasons.push('very_short_description'); }
    if((s.images||0) < 1){ risk += 0.10; reasons.push('no_images'); }

    // 5. account trust
    if(!s.verifiedPhone){ risk += 0.08; reasons.push('unverified_phone'); }
    if((s.accountAgeDays||0) < 1){ risk += 0.12; reasons.push('brand_new_account'); }
    if((s.trustScore||50) < 30){ risk += 0.10; reasons.push('low_trust_score'); }

    // 6. reports / velocity
    if((s.userReports||0) > 0){ risk += Math.min(0.25, s.userReports*0.08); reasons.push('prior_reports'); }
    if((s.velocity24h||0) > 8){ risk += 0.15; reasons.push('high_posting_velocity'); }

    // 7. IP / geo risk (stub)
    risk += (s.ipRisk||0)*0.1;

    // 8. ML boost – logistic blend (mock – in prod call local ONNX)
    // score = sigmoid( w·features )
    const mlBoost = Math.max(0, Math.min(0.15,
      ( (s.trustScore? (50 - s.trustScore)/200 : 0) +
        (s.userReports||0)*0.03 )
    ));
    risk += mlBoost;
    if(mlBoost>0.05) reasons.push('ml_anomaly');

    risk = Math.max(0, Math.min(0.99, risk));

    let verdict: 'OK'|'REVIEW'|'BLOCK' = 'OK';
    if(risk >= 0.7) verdict = 'BLOCK';
    else if(risk >= 0.38) verdict = 'REVIEW';

    return { risk: Number(risk.toFixed(3)), verdict, reasons, model: 'chatcart-fraud-v2.1', ts: new Date().toISOString() };
  }

  async checkListing(listingId: string){
    const l = await this.prisma.listing.findUnique({
      where:{ id: listingId },
      include:{ seller:{ include:{ trustScore:true, _count:{ select:{ /* reports filed against */ } } } } }
    });
    if(!l) return { error:'not_found' };
    // market avg – simple category median stub
    const marketAvg = Number(l.price) * 1.35;
    const res = this.score({
      text: `${l.title} ${l.description}`,
      price: Number(l.price),
      marketAvg,
      images: 3, // TODO: count images
      accountAgeDays: 120,
      verifiedPhone: l.seller.phoneVerified,
      verifiedEmail: l.seller.emailVerified,
      trustScore: l.seller.trustScore?.score ?? 50,
      userReports: l.seller.trustScore?.reportsCount ?? 0,
      velocity24h: 1,
    });
    // persist
    await this.prisma.listing.update({
      where:{ id: listingId },
      data:{ scamRisk: res.risk, aiScore: 1-res.risk }
    }).catch(()=>{});
    this.log.log(`fraud ${listingId} risk=${res.risk} → ${res.verdict}`);
    return res;
  }

  constructor(private prisma: PrismaService){}
}
