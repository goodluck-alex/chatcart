import { Controller, Get, Param } from '@nestjs/common';
import { UsersService } from './users.service';
import { ApiTags } from '@nestjs/swagger';
@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(private svc:UsersService){}
  @Get(':id') me(@Param('id') id:string){ return this.svc.me(id); }
}
