import { Controller, Post, UploadedFile, UseInterceptors, Body } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { VoiceService } from './voice.service';
import { SearchService } from '../search/search.service';

@ApiTags('voice')
@Controller('voice')
export class VoiceController {
  constructor(private voice: VoiceService, private search: SearchService) {}

  @Post('search')
  @UseInterceptors(FileInterceptor('audio'))
  @ApiConsumes('multipart/form-data')
  @ApiBody({ schema: { type:'object', properties:{ audio:{type:'string',format:'binary'}, locale:{type:'string', example:'en-UG'} } }})
  async voiceSearch(@UploadedFile() file: Express.Multer.File, @Body('locale') locale?: string){
    const buffer = file?.buffer || Buffer.alloc(0);
    const stt = await this.voice.transcribe(buffer, locale || 'auto');
    const search = await this.search.intelligent(stt.text);
    return { ...stt, ...search, mode: 'voice' };
  }

  @Post('transcribe')
  @UseInterceptors(FileInterceptor('audio'))
  transcribe(@UploadedFile() file: Express.Multer.File){
    return this.voice.transcribe(file?.buffer || Buffer.alloc(0));
  }
}
