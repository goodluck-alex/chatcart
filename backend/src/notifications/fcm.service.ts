import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class FcmService {
  private log = new Logger(FcmService.name);
  // In prod: import firebase-admin, initializeApp({ credential: cert(...) })
  async sendToUser(userId: string, title: string, body: string, data: Record<string,string> = {}){
    // lookup user FCM tokens from DB – stub
    this.log.log(`FCM → ${userId}: ${title} – ${body}`);
    // Example firebase-admin:
    // await admin.messaging().send({ token, notification:{title,body}, data })
    return { sent: 1, mock: true };
  }
  async sendToTopic(topic: string, title: string, body: string){
    this.log.log(`FCM topic ${topic}: ${title}`);
    return { ok: true };
  }
}
