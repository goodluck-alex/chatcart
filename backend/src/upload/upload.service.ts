import { Injectable } from '@nestjs/common';
@Injectable()
export class UploadService {
  async process(buffer: Buffer, filename: string){
    // sharp -> webp resize – stub returns R2 url
    const key = `listings/${Date.now()}-${filename}.webp`;
    return {
      url: `https://cdn.chatcart.com/${key}`,
      webpUrl: `https://cdn.chatcart.com/${key}`,
      thumbUrl: `https://cdn.chatcart.com/thumb_${key}`,
      width: 1200, height: 900
    };
  }
}
