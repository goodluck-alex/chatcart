// pnpm add @sentry/nextjs
// npx @sentry/wizard -i nextjs
// Minimal manual init (if not using wizard)
export function initSentry(){
  if(typeof window==='undefined') return;
  if(!(window as any).__SENTRY_INITIALIZED && process.env.NEXT_PUBLIC_SENTRY_DSN){
    import('@sentry/browser').then(S=>{
      S.init({
        dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
        tracesSampleRate: 0.1,
        replaysSessionSampleRate: 0,
        replaysOnErrorSampleRate: 0.3,
        environment: process.env.NODE_ENV,
        integrations: [
          // new S.BrowserTracing(),
          // new S.Replay()
        ],
        beforeSend(event){
          // scrub PII
          if(event.request?.cookies) delete event.request.cookies;
          return event;
        }
      });
      (window as any).__SENTRY_INITIALIZED = true;
    });
  }
}
