import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import * as crypto from 'crypto';

// Referral – V1.1
// Flow: invite link ?ref=CODE → signup → reward both
// Rewards: Free featured days, store credit UGX, premium badge days
// No cash payouts – keeps “never hold funds” principle

@Injectable()
export class ReferralService {
  constructor(private prisma: PrismaService){}

  // generate code e.g. CC-IVAN-7F3
  codeFor(userId: string, name: string){
    const base = name.toUpperCase().replace(/[^A-Z]/g,'').slice(0,6) || 'CC';
    const hash = crypto.createHash('md5').update(userId).digest('hex').slice(0,3).toUpperCase();
    return `CC-${base}-${hash}`;
  }

  async createInvite(inviterId: string){
    const user = await this.prisma.user.findUnique({ where:{ id: inviterId }});
    const code = this.codeFor(inviterId, user?.name || 'USER');
    // in prod: upsert referrals table
    return {
      code,
      url: `https://chatcart.com/join?ref=${code}`,
      qr: `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(`https://chatcart.com/join?ref=${code}`)}`,
      whatsappShare: `https://wa.me/?text=${encodeURIComponent(`Join me on ChatCart – AI classifieds Uganda 🇺🇬 ${`https://chatcart.com/join?ref=${code}`}`)}`
    };
  }

  async redeem(refCode: string, newUserId: string){
    // lookup inviter by code – simplified
    // reward both:
    const rewards = {
      inviter: { featuredDays: 3, label: '3 days Featured listing' },
      invitee: { featuredDays: 2, label: 'Welcome – 2 days Featured' }
    };
    // TODO: insert into referral_redemptions, grant FeaturePlan
    return { ok:true, refCode, rewards, message: 'Referral applied – no cash, ChatCart never holds funds.' };
  }

  async stats(userId: string){
    // mock – replace with DB aggregate
    return {
      code: this.codeFor(userId, 'USER'),
      clicks: 47,
      signups: 8,
      qualified: 5, // completed first listing
      rewardsEarned: [
        { date:'2026-06-28', type:'featured_days', value:3 },
        { date:'2026-06-14', type:'featured_days', value:3 },
      ],
      totalValueUGX: 75000,
      leaderboardRank: 34
    };
  }
}
