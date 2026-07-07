import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { TrustService } from './trust.service';
@ApiTags('trust')
@Controller('trust')
export class TrustController {
  constructor(private svc:TrustService){}
  @Get(':userId') get(@Param('userId') id:string){ return this.svc.score(id); }
}
