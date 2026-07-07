import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import * as crypto from 'crypto';

@Injectable()
export class ApiKeyGuard implements CanActivate {
  constructor(private prisma: PrismaService){}
  async canActivate(ctx: ExecutionContext){
    const req = ctx.switchToHttp().getRequest();
    const key = (req.headers['x-api-key'] || req.query.api_key || '').toString();
    if(!key) throw new UnauthorizedException('X-API-Key required – get yours at chatcart.com/developers');
    // hash = sha256(key)
    const hash = crypto.createHash('sha256').update(key).digest('hex');
    // lookup – in prod use api_keys table
    // const k = await this.prisma.apiKey.findFirst({ where:{ keyHash: hash, active:true }})
    // mock allow cc_live_*
    const ok = key.startsWith('cc_live_') || key.startsWith('cc_test_');
    if(!ok) throw new UnauthorizedException('Invalid API key');
    // rate limit – 120 req/min free, 1200 pro – use Throttler
    req.apiClient = { tier: key.includes('pro') ? 'pro' : 'free', keyPrefix: key.slice(0,12) };
    return true;
  }
}
