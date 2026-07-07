import { Controller, Post, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags } from '@nestjs/swagger';
import { UploadService } from './upload.service';
@ApiTags('upload')
@Controller('upload')
export class UploadController {
  constructor(private svc:UploadService){}
  @Post()
  @UseInterceptors(FileInterceptor('file'))
  async upload(@UploadedFile() file: Express.Multer.File){
    if(!file) return { mock:true, url:'https://picsum.photos/800/600' };
    return this.svc.process(file.buffer, file.originalname);
  }
}
