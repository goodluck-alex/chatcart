import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { SavedSearchAlertsService } from './saved-search.processor';

// Enable with: imports: [ScheduleModule.forRoot()]
@Injectable()
export class SavedSearchCron {
  private log = new Logger(SavedSearchCron.name);
  constructor(private alerts: SavedSearchAlertsService){}
  
  // every 15 min
  @Cron(CronExpression.EVERY_30_MINUTES)
  async handle(){
    const res = await this.alerts.run(30);
    this.log.log(`Saved-search cron: ${res.alerts}/${res.checked} alerts`);
  }
}
// Add to NotificationsModule providers, and:
// npm i @nestjs/schedule
// imports: [ScheduleModule.forRoot()]
