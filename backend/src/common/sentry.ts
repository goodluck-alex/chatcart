import * as Sentry from '@sentry/node';
import { nodeProfilingIntegration } from '@sentry/profiling-node';

export function initSentry(){
  if(!process.env.SENTRY_DSN) return;
  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.NODE_ENV || 'production',
    tracesSampleRate: 0.15,
    profilesSampleRate: 0.05,
    integrations: [
      nodeProfilingIntegration(),
    ],
    // PII scrub
    beforeSend(event){
      if(event.request?.headers){
        delete event.request.headers['authorization'];
        delete event.request.headers['cookie'];
      }
      return event;
    }
  });
}
