#!/usr/bin/env ts-node
// pnpm run search:reindex
// or: ts-node -r tsconfig-paths/register src/search/reindex.command.ts

import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { MeiliService } from './meilisearch.service';

async function run(){
  console.log('🔄 ChatCart Meilisearch full reindex…');
  const app = await NestFactory.createApplicationContext(AppModule, { logger: ['log','error','warn'] });
  const meili = app.get(MeiliService);
  const t0 = Date.now();
  const res = await meili.fullReindex();
  const ms = Date.now() - t0;
  console.log(`✅ Indexed ${res.indexed} listings in ${ms}ms (${(res.indexed/(ms/1000)).toFixed(1)}/sec)`);
  console.log('Ranking: words > typo > proximity > attribute > sort > exactness > featured > trustBoost > viewCount > createdAt');
  console.log('Synonyms: premio, harrier/harier, iphone/apple phone, plot/land/kibanja, apartment/muzigo, boda/motorcycle…');
  console.log('Typo tolerance: 1 typo ≥4 chars, 2 typos ≥8 chars');
  await app.close();
  process.exit(0);
}
run().catch(e=>{ console.error(e); process.exit(1); });
