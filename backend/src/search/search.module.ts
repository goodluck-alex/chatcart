import { Module } from '@nestjs/common';
import { SearchController } from './search.controller';
import { SearchService } from './search.service';
import { MeiliService } from './meilisearch.service';
import { SearchIndexer } from './search.indexer';
@Module({ controllers: [SearchController], providers: [SearchService, MeiliService, SearchIndexer], exports: [MeiliService, SearchService] })
export class SearchModule {}
