import { INestApplication } from '@nestjs/common';
import helmet from 'helmet';
// pnpm add helmet

export function applySecurity(app: INestApplication){
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'", "https://*.chatcart.com", "https://cdn.jsdelivr.net"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        imgSrc: ["'self'", "data:", "https:", "blob:"],
        connectSrc: ["'self'", "https://api.chatcart.com", "https://*.chatcart.com", "wss://api.chatcart.com", "https://*.tile.openstreetmap.org", "https://*.firebaseio.com", "wss://*.firebaseio.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
        frameAncestors: ["'none'"],
      }
    },
    crossOriginEmbedderPolicy: false,
  }));
  // trust proxy for Render / Vercel
  const http = app.getHttpAdapter();
  http.getInstance().set?.('trust proxy', 1);

  // basic security headers already via helmet
  // Rate limiting: ThrottlerModule already global 120/min
  // Additional sensitive routes: login 5/min – use @Throttle(5,60)
}
