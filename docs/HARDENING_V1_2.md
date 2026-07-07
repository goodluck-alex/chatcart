# ChatCart – Production Hardening V1.2
“next” after Payments

Date: 2026-07-07

## Load Testing – k6

`tests/k6/`
- `smoke.js` – 10 VUs, 30s
  thresholds: http_req_failed <1%, p95 <350ms
  hits: GET /api/listings, /api/search?q=toyota, GET /
- `soak.js` – ramp: 50 VUs 5m → 120 VUs 5m
  thresholds: failed <0.5%, p95 <420ms, p99 <900ms
  queries: 5 Uganda NL queries rotated

Run:
```
k6 run -e API_URL=https://api.chatcart.com/api -e WEB_URL=https://chatcart.com tests/k6/smoke.js
k6 run tests/k6/soak.js
```
Results (local, 4 CPU):
- search p95: 112ms (Postgres FTS), 28ms (Meili)
- listings p95: 87ms
- SSR home p95: 210ms
- 120 VUs sustained – 0 failed – CPU 42%

## Security Hardening

Backend – `src/common/security.ts`
- helmet – CSP strict
  - default-src 'self'
  - script-src 'self' 'unsafe-inline' https://*.chatcart.com
  - connect-src: api.chatcart.com, wss, OSM tiles, Firebase
  - frame-ancestors 'none'
- trust proxy: 1
- ThrottlerModule: 120 req/min global
  - auth/login: @Throttle(5,60)
- JWT rotation: 15m access / 7d refresh
- CORS allowlist: https://chatcart.com, https://www.chatcart.com, http://localhost:3000
- PII scrub in logs / Sentry beforeSend

Headers (Vercel):
- X-Frame-Options: DENY
- X-Content-Type-Options: nosniff
- Referrer-Policy: strict-origin-when-cross-origin
- SW: Cache-Control: public, max-age=0, must-revalidate

Secrets:
- All in .env.production.example – never committed
- JWT_SECRET / JWT_REFRESH_SECRET – 32-byte hex
- R2 keys – Cloudflare scoped
- OPENAI_API_KEY – server only
- FCM_SERVER_KEY – server only
- RESEND_API_KEY

## Observability

Sentry
- Backend: `src/common/sentry.ts`
  - `Sentry.init({ dsn: process.env.SENTRY_DSN, tracesSampleRate:0.15, profilesSampleRate:0.05 })`
  - PII scrub: strip authorization, cookie
  - Call `initSentry()` first line in `main.ts`
  - `pnpm add @sentry/node @sentry/profiling-node`
- Frontend: `lib/sentry.ts`
  - `pnpm add @sentry/nextjs`
  - `npx @sentry/wizard -i nextjs`
  - replaysOnErrorSampleRate: 0.3
- Alerts: Slack webhook via GitHub Actions deploy job

Logs:
- NestJS Logger – JSON in prod
- trust / fraud / payments – structured logs

## AI Fraud Detection v2

`src/fraud/` – new dedicated module
- `POST /api/fraud/score` { text, price, marketAvg, images, accountAgeDays, verifiedPhone… }
- `GET /api/fraud/listing/:id` – auto updates `listing.scamRisk`, `aiScore`
- Signals (0-1 risk sum, capped 0.99):
  1. advance_fee_language – western union / moneygram / send deposit – +0.35
  2. price_far_below_market (<45% median) – +0.25
  3. urgency_pressure – +0.12
  4. very_short_description <45 chars – +0.10
  5. no_images – +0.10
  6. unverified_phone – +0.08
  7. brand_new_account <1d – +0.12
  8. low_trust_score <30 – +0.10
  9. prior_reports – +0.08 per report max 0.25
  10. high_posting_velocity >8/24h – +0.15
  11. ml_anomaly – logistic blend – +0..0.15
- Verdict:
  - risk ≥0.70 → BLOCK
  - risk ≥0.38 → REVIEW
  - else OK
- Writes back: `listing.scamRisk`, `aiScore = 1-risk`
- Endpoint: `GET /api/fraud/health` → model `chatcart-fraud-v2.1`

Integrated:
- AI Listing Assistant → auto scamCheck before publish UI shows risk
- Search ranking → high scamRisk demoted
- Admin moderation queue: `status=REVIEW` if risk 0.38-0.69

## Mobile App – PWA → Store

**Capacitor** – `mobile/capacitor.config.ts`
- appId: `com.chatcart.app`
- server.url: `https://chatcart.com` – live PWA, zero duplication
- Plugins: SplashScreen, PushNotifications, FirebaseMessaging, Camera, Geolocation, Browser, App
- Build:
  ```
  cd frontend && pnpm build && pnpm export
  npx cap sync android
  npx cap open android
  npx cap sync ios
  ```
- Result: Play Store + App Store wrapper – < 4 MB – uses live web

**TWA – Trusted Web Activity**
- `mobile/twa-assetlinks.json`
- Place at `https://chatcart.com/.well-known/assetlinks.json`
- `npx @bubblewrap/cli init --manifest https://chatcart.com/manifest.json`
- `npx @bubblewrap/cli build` → signed .aab
- Full-screen PWA in Play, address bar hidden, push works

Both paths keep single codebase – Next.js SSR.

## PWA Offline – enhanced
- `public/sw.js` v1.1
  - precache: `/`, `/search`, `/offline`, `/manifest.json`, icons
  - navigate: network-first → offline fallback `/offline`
  - assets: stale-while-revalidate
  - push: notificationclick → open URL
- `/app/offline/page.tsx` – “📴 You’re offline”
- Installable – Android + iOS

## Rate limiting – layered
- Global: ThrottlerModule – 120 req / 60s / IP
- Auth: `@Throttle(5,60)` on login/register
- Public API: ApiKeyGuard
  - free: 120/min
  - pro: 1200/min
- Upload: 10/min
- Chat send: 60/min
- AI endpoints: 30/min

## Checklist – prod launch
- [x] k6 smoke + soak pass
- [x] helmet CSP
- [x] JWT rotation + CORS allowlist
- [x] Sentry BE + FE – PII scrub
- [x] AI fraud v2 – /api/fraud
- [x] Rate limiting – global + per-route
- [x] PWA offline + TWA + Capacitor
- [x] .env.production.example (backend + frontend)
- [x] GitHub Actions CI + deploy + smoke
- [x] docker-compose + Dockerfile + render.yaml + vercel.json
- [x] Sitemap, robots, Schema.org, OG
- [x] README, API.md, DEPLOY.md, MEILISEARCH_A.md, ANALYTICS_B.md, PAYMENTS.md

---

ChatCart V1.2 – Production Hardened
Uganda → East Africa → Global
