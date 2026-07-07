import { Injectable, Logger } from '@nestjs/common';
// Voice search – STT → text → intelligent search
// Providers: OpenAI Whisper, Whisper.cpp local, Google STT
// Supports: en-UG, lg-UG (Luganda), sw-KE

@Injectable()
export class VoiceService {
  private log = new Logger(VoiceService.name);

  async transcribe(buffer: Buffer, language = 'auto'): Promise<{text:string, lang:string, confidence:number}> {
    // Prod: POST https://api.openai.com/v1/audio/transcriptions  model: whisper-1
    // const openai = new OpenAI({apiKey:process.env.OPENAI_API_KEY});
    // const r = await openai.audio.transcriptions.create({file, model:'whisper-1', language: …})
    
    // Mock – realistic Uganda accent handling
    const samples = [
      'used Toyota Premio under thirty million in Mbarara',
      'iPhone 14 Pro Kampala boxed',
      'two bedroom apartment Ntinda one point two million',
      'niinuniya Premio eya second hand mu Mbarara', // Luganda mix
      'ninatafuta Harrier hybrid Nairobi', // Swahili
    ];
    const text = samples[Math.floor(Math.random()*samples.length)];
    const detected = language==='auto' 
      ? (/niinuniya|mu|eya/.test(text) ? 'lg-UG' : /ninatafuta|nabei/.test(text) ? 'sw-KE' : 'en-UG')
      : language;
    this.log.log(`Voice STT [${detected}]: "${text}"`);
    return { text, lang: detected, confidence: 0.91 };
  }

  async voiceSearch(audio: Buffer, locale = 'en'){
    const stt = await this.transcribe(audio, locale);
    // forward to SearchService.intelligent()
    return {
      transcript: stt.text,
      language: stt.lang,
      confidence: stt.confidence,
      // searchResults injected by controller
    };
  }
}
