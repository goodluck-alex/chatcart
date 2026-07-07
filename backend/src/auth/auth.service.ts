import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../common/prisma.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService, private jwt: JwtService) {}

  async register(dto: {email?: string; phone?: string; name: string; password: string}) {
    const hash = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        phone: dto.phone,
        name: dto.name,
        passwordHash: hash,
        trustScore: { create: { score: 50 } }
      }
    });
    return this.tokens(user.id);
  }

  async login(emailOrPhone: string, password: string) {
    const user = await this.prisma.user.findFirst({
      where: { OR: [{ email: emailOrPhone }, { phone: emailOrPhone }] }
    });
    if (!user || !user.passwordHash) throw new UnauthorizedException();
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) throw new UnauthorizedException();
    await this.prisma.user.update({ where: {id: user.id}, data: { lastActiveAt: new Date() }});
    return { ...await this.tokens(user.id), user: { id: user.id, name: user.name, email: user.email } };
  }

  private async tokens(userId: string) {
    const access_token = await this.jwt.signAsync({ sub: userId });
    const refresh_token = await this.jwt.signAsync(
      { sub: userId },
      { secret: process.env.JWT_REFRESH_SECRET || 'refresh-dev', expiresIn: '7d' }
    );
    return { access_token, refresh_token };
  }

  async verifyPhone(userId: string, code: string) {
    // mock verify – in prod check Africa's Talking / Twilio
    await this.prisma.user.update({ where: { id: userId }, data: { phoneVerified: true }});
    await this.prisma.trustScore.upsert({
      where: { userId },
      update: { verifiedPhone: true },
      create: { userId, verifiedPhone: true, score: 60 }
    });
    return { ok: true };
  }

  async verifyEmail(userId: string) {
    await this.prisma.user.update({ where: { id: userId }, data: { emailVerified: true }});
    return { ok: true };
  }
}
