# ChatCart – Option C: Git → GitHub → Vercel + Render – One-command Prod

**Status:** V1 complete – AI classifieds, trust, chat, search, analytics, QR, PWA  
**Date:** 2026-07-07  
**Repo layout:** monorepo – `frontend/` + `backend/`

---

## One-command bootstrap

```bash
git clone <your-fork>
cd chatcart
chmod +x scripts/setup.sh
./scripts/setup.sh your-org/chatcart
```

`scripts/setup.sh` does:
1. `git init` + initial commit (conventional)
2. `gh repo create your-org/chatcart --public --push`
3. Creates `backend/.env` + `frontend/.env.local` from `.env.example`
4. `pnpm install`, `prisma generate`, `pnpm build` (backend+frontend) – smoke
5. Prints secrets checklist with exact env names

Then:
```bash
./scripts/deploy-all.sh
```
- builds prod locally
- tags `vYYYY.MM.DD-<sha>`
- `git push origin main --tags`
- GitHub Actions → CI → Vercel + Render → smoke test

---

## CI/CD

`.github/workflows/`
- `ci.yml` – pnpm cache, prisma generate, build both workspaces on PR
- `deploy.yml` – **unified prod pipeline**
  - test → deploy-backend (Render hook) → deploy-frontend (Vercel) → smoke
  - caches pnpm store
  - purges Cloudflare CDN
  - optional Slack notify
- `deploy-frontend.yml` / `deploy-backend.yml` – split, path-filtered

Secrets required – GitHub → Settings → Actions:
```
VERCEL_TOKEN
VERCEL_ORG_ID
VERCEL_PROJECT_ID
RENDER_DEPLOY_HOOK_URL
CF_ZONE_ID        # optional CDN purge
CF_API_TOKEN
ADMIN_TOKEN       # optional /search/reindex
SLACK_WEBHOOK     # optional
```

---

## Environments

**Frontend – Vercel**
File: `frontend/vercel.json`
- Framework: nextjs
- Regions: iad1
- Security headers: X-Frame-Options DENY, etc.
- SW cache-control: no-cache

Env (Vercel → Settings):
```
NEXT_PUBLIC_API_URL=https://api.chatcart.com/api
NEXT_PUBLIC_WS_URL=https://api.chatcart.com
NEXT_PUBLIC_MAPS_TILES=https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=chatcart-ug
NEXT_PUBLIC_FCM_VAPID_KEY=...
```

**Backend – Render**
File: `backend/render.yaml` + `backend/Dockerfile`
- Node 20 alpine, pnpm
- Build: `pnpm install && pnpm prisma generate && pnpm build`
- Start: `node dist/main`
- DB: Neon PostgreSQL – auto-injected `DATABASE_URL`
- Health: `/api`

Env (Render):
```
NODE_ENV=production
PORT=4000
DATABASE_URL=...
JWT_SECRET=...
JWT_REFRESH_SECRET=...
FRONTEND_URL=https://chatcart.com
R2_ENDPOINT=...
R2_ACCESS_KEY_ID=...
R2_SECRET_ACCESS_KEY=...
OPENAI_API_KEY=...
SEARCH_PROVIDER=meilisearch
MEILISEARCH_HOST=...
MEILISEARCH_KEY=...
EMAIL_PROVIDER=resend
RESEND_API_KEY=...
EMAIL_FROM="ChatCart <alerts@chatcart.com>"
FCM_SERVER_KEY=...
```

**DB – Neon**
```bash
pnpm --filter backend prisma migrate deploy
pnpm --filter backend prisma:seed
```

**Search – Meilisearch**
```bash
pnpm run search:reindex
# ✅ Indexed 1240 listings in 2840ms
```

**Storage – Cloudflare R2**
Bucket `chatcart`, public `https://cdn.chatcart.com`

---

## PWA + FCM

- `app/manifest.ts` → `/manifest.webmanifest`
- `/public/sw.js` – stale-while-revalidate, offline cache
- `/public/icon-192.png`, `icon-512.png`, `icon-maskable.png`, `og.png`
- `<PWA />` auto-registers SW
- `<PushPrompt />` – 4s delay, “Enable notifications”
- `lib/fcm.ts` – Firebase v10, getToken(VAPID)

---

## Live API surface

```
https://chatcart.com
https://api.chatcart.com/api/docs  (Swagger)

GET  /api/listings
GET  /api/listings/:slug
POST /api/listings
GET  /api/search?q=Used Toyota Premio under UGX 30M in Mbarara
POST /api/ai/analyze-image
GET  /api/stores/:slug
GET  /api/analytics/seller/:id
GET  /api/analytics/store/:slug
GET  /api/analytics/listing/:id
WS   /chat
POST /api/upload
GET  /api/trust/:userId
```

---

## Smoke test (prod)

```bash
curl -s https://chatcart.com | grep -q "ChatCart" && echo "✅ FE"
curl -s https://api.chatcart.com/api | head
curl -s "https://api.chatcart.com/api/search?q=premio" | jq .count
# expect: {"parsed":{...},"results":[...],"engine":"meilisearch","typoTolerant":true}
```

---

## Cost

| Service | Plan | $/mo |
|---|---|---|
| Vercel | Hobby | 0 |
| Render | Starter | 7 |
| Neon PG | Free | 0 |
| Cloudflare R2 | ~10GB | ~1 |
| Cloudflare CDN | Free | 0 |
| Meilisearch | Fly.io 1x shared | 0–5 |
| Firebase FCM | Free | 0 |
| Resend | 3k emails/mo free | 0 |
| OSM tiles | Free | 0 |
| **Total** | | **~$8–13** |

Scales to 50k listings / 200k MAU before needing Meili upgrade ($29) + Render Standard ($25).

---

## Repo quick tree

```
chatcart/
├── frontend/
│   ├── app/
│   │   ├── page.tsx              # SSR home – 2-col mobile cards
│   │   ├── listings/[slug]/page.tsx  # SEO + Map + QRShare
│   │   ├── store/[slug]/page.tsx
│   │   ├── search/page.tsx       # AI NL + skeletons
│   │   ├── chat/page.tsx         # useChat() live
│   │   ├── post/page.tsx         # AI assistant
│   │   ├── dashboard/
│   │   │   ├── page.tsx          # seller KPIs
│   │   │   ├── analytics/page.tsx
│   │   │   └── store/page.tsx    # QR + insights
│   │   ├── saved-searches/page.tsx
│   │   ├── manifest.ts, sitemap.ts, robots.ts
│   ├── components/
│   │   ListingCard.tsx, BottomNav.tsx, CategoryRail.tsx,
│   │   Map.tsx, QRShare.tsx, AiAssistant.tsx,
│   │   SkeletonCard.tsx, PWA.tsx, PushPrompt.tsx
│   ├── lib/
│   │   api.ts, useChat.ts, useInfiniteScroll.ts, fcm.ts
│   ├── public/
│   │   sw.js, manifest.json, icon-192/512.png, og.png
│   └── vercel.json
├── backend/
│   ├── prisma/schema.prisma (27 models)
│   ├── src/
│   │   ├── auth, users, listings, stores, categories
│   │   ├── search/  meilisearch.service.ts + reindex.command.ts
│   │   ├── ai/
│   │   ├── chat/  (Socket.IO gateway)
│   │   ├── analytics/  analytics.service.ts
│   │   ├── notifications/
│   │   │   fcm.service.ts
│   │   │   email.service.ts
│   │   │   saved-search.processor.ts
│   │   │   saved-search.cron.ts
│   │   ├── trust, reviews, upload
│   │   ├── app.module.ts, main.ts
│   ├── Dockerfile
│   └── render.yaml
├── .github/workflows/
│   ├── ci.yml
│   ├── deploy.yml
│   ├── deploy-frontend.yml
│   ├── deploy-backend.yml
├── scripts/
│   ├── setup.sh
│   └── deploy-all.sh
├── docs/
│   ├── API.md
│   ├── DEPLOYMENT.md
│   ├── MEILISEARCH_A.md
│   └── ANALYTICS_B.md
├── README.md
└── DEPLOY_PROD_C.md  (this file)
```

---

## One-liner prod

```bash
./scripts/setup.sh your-org/chatcart && ./scripts/deploy-all.sh
# → GitHub created
# → Vercel + Render deploy
# → https://chatcart.com live
# → https://api.chatcart.com/api/docs
```

ChatCart V1 – A + B + C complete.
AI classifieds • Direct buyer↔seller • Never hold funds • Kampala → Uganda → East Africa
