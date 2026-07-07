import { Injectable } from '@nestjs/common';
@Injectable()
export class AiService {
  async analyzeImage(imageUrl: string){
    // Stub – in prod call OpenAI vision / local CLIP
    return {
      detected: 'iPhone 14 Pro',
      confidence: 0.92,
      suggestedTitle: 'iPhone 14 Pro 256GB - Excellent Condition',
      suggestedDescription: 'Genuine Apple iPhone 14 Pro, 256GB, Deep Purple. 100% battery health, boxed with original accessories. Used carefully for 8 months. No scratches. Face ID perfect. Shop warranty included.',
      suggestedCategory: 'mobile-phones',
      suggestedTags: ['iphone','apple','256gb','boxed','kampala'],
      suggestedPrice: { min: 2900000, max: 3400000, currency: 'UGX' },
      attributes: { brand: 'Apple', model: 'iPhone 14 Pro', storage: '256GB' },
      qualityScore: 87,
      scamRisk: 0.07,
      duplicateRisk: 0.12
    };
  }
  async generateListing(prompt: string){
    return {
      title: prompt.slice(0,70),
      description: `AI-generated professional listing for: ${prompt}\n\nKey features:\n- Excellent condition\n- Genuine product\n- Ready for inspection\n- Negotiable\n\nCall or WhatsApp to view. Located Kampala.`,
      category: 'electronics',
      tags: prompt.toLowerCase().split(' ').slice(0,5),
      priceRange: { min: 500000, max: 1500000 }
    };
  }
  async scamCheck(text: string){
    const flags = [];
    if(/western union|moneygram|send deposit|overseas/i.test(text)) flags.push('advance_fee');
    if(/too good|half price|urgent/i.test(text)) flags.push('too_good_true');
    const risk = Math.min(0.95, flags.length * 0.35);
    return { risk, flags, verdict: risk>0.6 ? 'REVIEW' : 'OK' };
  }
}
