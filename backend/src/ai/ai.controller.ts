import { Body, Controller, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AiService } from './ai.service';
@ApiTags('ai')
@Controller('ai')
export class AiController {
  constructor(private svc:AiService){}
  @Post('analyze-image') analyze(@Body() b:{imageUrl:string}){ return this.svc.analyzeImage(b.imageUrl); }
  @Post('generate-listing') gen(@Body() b:{prompt:string}){ return this.svc.generateListing(b.prompt); }
  @Post('scam-check') scam(@Body() b:{text:string}){ return this.svc.scamCheck(b.text); }
}
