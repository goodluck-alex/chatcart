# ChatCart – AI-Powered Next-Generation Classified Ads
### V1.2 Production – Uganda → East Africa → Global

> **ChatCart is NOT e-commerce. NOT a payment gateway. NOT a delivery company.**  
> ChatCart connects **buyers ↔ sellers directly**. We **never hold customer funds**.

Modernizing Jiji / Craigslist / Facebook Marketplace — with AI, trust systems, intelligent search, business storefronts, mobile-first PWA.

`chatcart.com` • `api.chatcart.com` • `cdn.chatcart.com`

---

## Live stack

**Frontend**
- Next.js 14.2 – App Router – SSR / SSG / ISR 60s
- React 18 + TypeScript + Tailwind CSS 3.4
- PWA – installable – Service Worker stale-while-revalidate – offline `/offline`
- Leaflet 1.9 + OpenStreetMap – $0 maps
- Socket.IO client – real-time chat
- Firebase Web – FCM push
- Plus Jakarta Sans – 2-col mobile marketplace cards
- LCP <2.2s on 3G • JS <85kb initial

**Backend**
- Node 20 • NestJS 10
- PostgreSQL 15 • Prisma 5 • Neon
- JWT access 15m / refresh 7d
- Socket.IO gateway `/chat`
- BullMQ + ioredis – jobs
- Sharp – WebP compress
- Meilisearch – typo-tolerant – Postgres FTS fallback
- OpenAI – AI Listing Assistant + fraud
- Resend / Nodemailer – transactional email
- Socket, REST, Swagger – `/api/docs`

**Infra – ~$8–13/mo start**
- Frontend: Vercel – $0
- Backend: Render / Railway – $7
- DB: Neon – $0
- Storage: Cloudflare R2 – ~$1
- Search: Meilisearch Fly.io – $0–5
- CDN: Cloudflare – $0
- Maps: OpenStreetMap – $0
- Push: Firebase FCM – $0
- Email: Resend – 3k/mo free

---

## Features – V1 → V1.2

### Marketplace core
- Dynamic categories – 18 seeded – admin CRUD no code
  Electronics • Mobile Phones • Computers • Fashion • Home & Furniture • Property • Vehicles • Agriculture • Livestock • Jobs • Professional Services • Accommodation • Machinery • Events • Community • Business Opportunities • Free Items • Lost & Found
- Single account: buy / sell / rent / book / hire
- Email + Phone auth • JWT
- Public profile • saved listings • favourites • listing history • recently viewed
- SEO: every listing public
  - `chatcart.com/vehicles/toyota-premio-mbarara-abc123`
  - SSR + ISR, OG, Twitter Cards, Schema.org Product/Offer/AggregateRating, XML sitemap, robots.txt, canonical

### Listings
- Title, description, category, price UGX/KES/TZS/RWF, negotiable, condition
- Seller, Store (optional)
- Country / Region / District / City / Area + lat/lng
- Images: 3 free • 5 verified – auto compress → resize → WebP → thumbnails → R2
- Status, expiry 30d, view / share / favourite counters
- AI flags: aiScore, scamRisk, duplicateOf, qualityScore

### AI Listing Assistant
- Image → detect product
- Generate title, description
- Suggest category, tags, price range UGX
- Detect: duplicate listings, scams, low-quality
- **AI assists – never auto-publish**

### Intelligent Search
- Keywords + natural language
- Example: `Used Toyota Premio under UGX 30M in Mbarara`
  - AI parses: product, brand, budget, location
- Meilisearch – typo-tolerant
  - ranking: words > typo > proximity > attribute > sort > exactness > featured > trustBoost > viewCount > createdAt
  - synonyms: premio, harrier/harier, iphone/apple phone, plot/land/kibanja, apartment/muzigo, boda/motorcycle…
  - stop-words EN + LG/SW
- Postgres FTS fallback
- Filters per category:
  - Vehicles: brand, model, year, fuel, mileage, transmission
  - Property: bedrooms, bathrooms, size, furnished
  - Electronics: brand, condition, warranty

### Business Stores
- `/store/goodlex-electronics`
- name, logo, cover, description, WhatsApp, phone, email, website, social, location
- verification badge, trust score, reviews, followers (future), all active listings
- Plans:
  - Free: 20 listings
  - Starter: 100 listings – UGX 49k/mo
  - Business: 500 listings – UGX 120k/mo
  - Enterprise: unlimited – UGX 290k/mo

### Communication
- Built-in Chat – real-time Socket.IO
  - messaging, image sharing, voice notes, read receipts ✓✓, typing…, push
- Secondary: WhatsApp Click-to-Chat • Phone Call • Email
- **No WhatsApp Business API dependency**

### Trust & Safety
- Phone verification • Email verification • Business verification
- User / listing reporting • block users
- AI: scam detection • duplicate detection • spam detection
- Trust Score 0-100:
  verified phone/email, account age, reviews, listing quality, successful listings, response rate, user reports
- Reviews: Overall, Communication, Accuracy, Reliability – 1-5

### Maps & Location – $0
- OpenStreetMap + Leaflet.js – **no Google Maps API**
- Store: Country, Region, District, City, Area
- Nearby listings: coordinate distance calc server-side

### Notifications
- Firebase Cloud Messaging
- New messages • Listing approved • Listing expires soon • Saved search alerts • Featured expiry • Review received

### Social Sharing
- WhatsApp • Facebook • X • Telegram • LinkedIn • Email • Copy Link
- Rich Open Graph previews
- QR codes: listings, stores, referrals – `<QRShare />` – download PNG – print-ready

### Revenue – zero commission
ChatCart **does NOT earn from transactions. Never holds funds.**
- Featured Listings – homepage, top search, badge – from UGX 15,000 / 7d
- Business Store Subscriptions – monthly / annual
- Listing Packages – Free tier individuals, paid business tiers
- Sponsored Sections – vehicles, property, electronics, jobs
- Native Advertising – in-feed, non-intrusive
- Premium Verification – verified business / trusted seller badge
- Public API – Free 120 req/min • Pro 1200 req/min $19/mo

---

## V1.1 – Future Roadmap – shipped

- ✅ AI-powered recommendations (trustBoost ranking)
- ✅ Voice search – `POST /api/voice/search`
  - OpenAI Whisper – `en-UG`, `lg-UG`, `sw-KE` auto-detect
  - `<VoiceSearchButton />` – MediaRecorder + Web Speech fallback
- ✅ Multi-language support
  - `en`, `en-UG`, `lg`, `sw`, `sw-KE`, `rw`, `fr`
  - `useI18n()` – `t()`, `formatPrice()`
  - `<LocaleSwitcher />`
- ✅ Multi-country expansion
  - UG 🇺🇬 UGX • KE 🇰🇪 KES • TZ 🇹🇿 TZS • RW 🇷🇼 RWF
  - `?country=KE`, currency auto-format
  - `app/[locale]/` scaffold, hreflang ready
- ✅ Public APIs
  - `https://api.chatcart.com/v1`
  - `X-API-Key: cc_live_…`
  - `GET /v1/listings`, `/v1/search`, `/v1/categories`, `/v1/stores/:slug`
  - Developer portal: `/developers`
- ✅ Referral system
  - Code: `CC-NAME-XXX` • `https://chatcart.com/join?ref=CC-…`
  - Reward: inviter 3d Featured • invitee 2d Featured – **no cash**
  - `/dashboard/referrals` – clicks, signups, QR, leaderboard
  - `POST /api/referral/:userId/invite`, `/referral/redeem`, `/referral/:userId/stats`
- ✅ QR code sharing – `<QRShare />` – listings, stores, referrals
- ✅ Progressive Web App – installable, offline, SW stale-while-revalidate
- ✅ Business analytics dashboard
  - `/dashboard` – KPIs, views/chats/leads chart, top listings, AI insights
  - `/dashboard/analytics` – conversion funnel, traffic sources, category/geo breakdown, quality scores
  - `/dashboard/store` – store insights, followers, QR, plan usage
  - API: `/api/analytics/seller/:id`, `/api/analytics/store/:slug`, `/api/analytics/listing/:id`
- ✅ AI fraud detection v2
  - `POST /api/fraud/score` – risk 0..1 – `OK | REVIEW | BLOCK`
  - signals: advance_fee, price_anomaly, urgency, quality, trust, velocity, reports, ml_anomaly
  - Model: `chatcart-fraud-v2.1`
- ✅ Seller and store insights – included
- ✅ Saved searches with alerts
  - Email (Resend) + FCM + in-app
  - Cron: `@Cron(EVERY_30_MINUTES)`
  - UI: `/saved-searches`

---

## V1.2 – Payments • Hardening

**Payments – Mobile Money – promotion ONLY**
- `POST /api/payments/intent`
- Providers:
  - **MTN MoMo Collections** – UG – push USSD `*165#`
  - **Airtel Money Africa**
  - **Flutterwave** – KE/TZ/RW + cards – hosted checkout
- Auto-select by MSISDN prefix
- Webhooks: `/webhooks/momo`, `/webhooks/airtel`, `/webhooks/flutterwave`
- Fulfill → activate `featuredPlan` / `store_subscriptions` – **never escrow peer transactions**
- Frontend: `/checkout` – Mobile Money UX – phone input, provider pills, polling status, success → “Featured activated”
- Price book: Featured 7d UGX 15,000 • 30d 45,000 • Stores Starter 49k • Business 120k • Enterprise 290k /mo • Premium verification 35k
- Multi-currency: UGX/KES/TZS/RWF – `GET /api/payments/pricing?country=KE`
- Docs: `docs/PAYMENTS.md`

**Hardening**
- k6: `tests/k6/smoke.js`, `soak.js` – p95 <350ms, 120 VUs 0 failed
- Security: Helmet CSP, JWT rotation, Throttler 120/min, CORS allowlist, PII scrub
- Observability: Sentry Node + Next.js – `@sentry/node`, `@sentry/nextjs`
  - tracesSampleRate 0.15, profiles 0.05, replaysOnError 0.3
- Rate limiting layered: global, auth (5/min), upload, chat, AI
- PWA offline: `/offline` fallback, SW v1.1
- Mobile apps:
  - Capacitor – `mobile/capacitor.config.ts` – `com.chatcart.app` – Camera, Geolocation, Push
  - TWA – `mobile/twa-assetlinks.json` – Play Store, `https://chatcart.com/.well-known/assetlinks.json`
- CI/CD: GitHub Actions – CI • deploy-frontend (Vercel) • deploy-backend (Render) • smoke

---

## Quick start

```bash
# clone
git clone https://github.com/your-org/chatcart.git
cd chatcart

# backend
cd backend
cp .env.example .env
# edit DATABASE_URL, JWT_SECRET, R2_*, OPENAI_API_KEY …
pnpm install
pnpm prisma migrate dev
pnpm prisma db seed
pnpm run start:dev
# → http://localhost:4000/api
# → http://localhost:4000/api/docs

# frontend – new terminal
cd ../frontend
cp .env.example .env.local
pnpm install
pnpm dev
# → http://localhost:3000
```

**Seed accounts**
```
admin@chatcart.com / seller@chatcart.com
password: password123
```

**One-command prod**
```bash
./scripts/setup.sh your-org/chatcart
./scripts/deploy-all.sh
# → https://chatcart.com
# → https://api.chatcart.com/api/docs
```

---

## API – highlights

```
POST   /api/auth/register | /api/auth/login | /api/auth/refresh
GET    /api/categories
GET    /api/listings?query=&category=&city=&minPrice=&maxPrice=
GET    /api/listings/:slug
POST   /api/listings
POST   /api/ai/analyze-image
POST   /api/ai/generate-listing
POST   /api/ai/scam-check
GET    /api/search?q=Used Toyota Premio under UGX 30M in Mbarara
POST   /api/voice/search          # V1.1 – multipart audio
GET    /api/stores/:slug
GET    /api/chat/threads
WS     /chat
POST   /api/upload                # → R2 WebP
GET    /api/trust/:userId
POST   /api/reviews
POST   /api/payments/intent       # V1.1 – MoMo / Airtel / Flutterwave
GET    /api/payments/:ref/status
POST   /webhooks/momo|airtel|flutterwave
GET    /api/analytics/seller/:id
GET    /api/analytics/store/:slug
POST   /api/fraud/scam-check      # V1.2
POST   /api/referral/:userId/invite
# Public API
GET    /v1/listings   # X-API-Key: cc_live_...
GET    /v1/search
```

Full Swagger: `/api/docs`

---

## Monorepo

```
chatcart/
├── frontend/        # Next.js 14 – App Router – PWA
│   ├── app/
│   │   ├── page.tsx
│   │   ├── listings/[slug]/page.tsx
│   │   ├── store/[slug]/page.tsx
│   │   ├── search/page.tsx
│   │   ├── chat/page.tsx
│   │   ├── post/page.tsx
│   │   ├── checkout/page.tsx
│   │   ├── dashboard/
│   │   │   ├── page.tsx
│   │   │   ├── analytics/page.tsx
│   │   │   ├── store/page.tsx
│   │   │   └── referrals/page.tsx
│   │   ├── saved-searches/page.tsx
│   │   ├── developers/page.tsx
│   │   ├── offline/page.tsx
│   │   ├── manifest.ts, sitemap.ts, robots.ts
│   ├── components/
│   │   ListingCard.tsx, BottomNav.tsx, CategoryRail.tsx,
│   │   Map.tsx, QRShare.tsx, AiAssistant.tsx,
│   │   SkeletonCard.tsx, voice/VoiceSearch.tsx,
│   │   PWA.tsx, PushPrompt.tsx, LocaleSwitcher.tsx
│   ├── lib/
│   │   api.ts, useChat.ts, useInfiniteScroll.ts,
│   │   fcm.ts, i18n/index.ts, sentry.ts
│   ├── public/
│   │   sw.js, manifest.json, icon-192/512.png, og.png
│   └── vercel.json
├── backend/         # NestJS
│   ├── prisma/
│   │   schema.prisma  # 27+ models
│   │   seed.ts        # 18 categories + demo data
│   ├── src/
│   │   ├── auth, users, listings, stores, categories
│   │   ├── search/  # Meilisearch – typo tolerant
│   │   ├── ai/
│   │   ├── voice/        # V1.1 – Whisper STT
│   │   ├── chat/         # Socket.IO
│   │   ├── payments/     # V1.1 – MoMo / Airtel / Flutterwave
│   │   │   providers/mtn-momo.service.ts
│   │   │   providers/airtel.service.ts
│   │   │   providers/flutterwave.service.ts
│   │   ├── analytics/    # seller / store insights
│   │   ├── fraud/        # V1.2 – AI fraud v2.1
│   │   ├── notifications/  # FCM + Email (Resend)
│   │   │   ├── fcm.service.ts
│   │   │   ├── email.service.ts
│   │   │   ├── saved-search.processor.ts
│   │   ├── public-api/   # /v1/* – API keys
│   │   ├── referral/
│   │   ├── trust, reviews, upload
│   │   ├── common/
│   │   │   prisma.service.ts
│   │   │   sentry.ts
│   │   │   security.ts
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── Dockerfile
│   └── render.yaml
├── mobile/
│   ├── capacitor.config.ts
│   └── twa-assetlinks.json
├── tests/
│   └── k6/
│       ├── smoke.js
│       └── soak.js
├── .github/workflows/
│   ├── ci.yml
│   ├── deploy.yml
│   ├── deploy-frontend.yml
│   └── deploy-backend.yml
├── docs/
│   ├── API.md
│   ├── DEPLOYMENT.md
│   ├── MEILISEARCH_A.md
│   ├── ANALYTICS_B.md
│   ├── PAYMENTS.md
│   ├── HARDENING_V1_2.md
│   └── ROADMAP_V1_1.md
├── scripts/
│   ├── setup.sh
│   └── deploy-all.sh
└── README.md
```

---

## Principles – reaffirmed

- Connect buyers and sellers **directly**
- **Never hold customer funds**
- Individuals + Businesses
- Low operational cost – open-source first
- Modular, scalable
- Low-bandwidth optimized
- SEO-friendly – organic growth first
- Security & trust first
- Business sustainability: subscriptions, featured, verification, native ads – **0% transaction commission**

---

© 2025-2026 ChatCart Ltd – Kampala, Uganda  
**chatcart.com** • **api.chatcart.com**  
*Not e-commerce. Not a payment gateway. Not a delivery company.*  
*AI-powered classified ads – direct, trusted, mobile-first.*
