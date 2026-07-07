import { Injectable, Logger } from '@nestjs/common';
import { MeiliService } from './meilisearch.service';

// Call from listings.service after create/update
@Injectable()
export class SearchIndexer {
  private log = new Logger(SearchIndexer.name);
  constructor(private meili: MeiliService) {}
  async onListingUpsert(id: string){
    try { await this.meili.indexListing(id); } catch(e){ this.log.warn('index fail '+e); }
  }
  async onListingDelete(id:string){
    try { await this.meili.deleteListing(id); } catch{}
  }
  async reindexAll(){
    return this.meili.fullReindex();
  }
}
