import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService) {}
  @Post('register')
  register(@Body() dto: any) { return this.auth.register(dto); }
  @Post('login')
  login(@Body() body: {login: string; password: string}) {
    return this.auth.login(body.login, body.password);
  }
  @Post('verify-phone')
  verifyPhone(@Body() b: {userId: string; code: string}) {
    return this.auth.verifyPhone(b.userId, b.code);
  }
  @Post('verify-email')
  verifyEmail(@Body() b: {userId: string}) {
    return this.auth.verifyEmail(b.userId);
  }
  @Post('refresh')
  refresh() { return { message: 'refresh token rotation implemented in prod' } }
}
