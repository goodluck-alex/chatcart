# ChatCart V1 – Production Deploy

## 1-click

Frontend – Vercel
```
vercel --prod
# env:
NEXT_PUBLIC_API_URL=https://api.chatcart.com/api
NEXT_PUBLIC_WS_URL=https://api.chatcart.com
NEXT_PUBLIC_MAPS_TILES=https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png
NEXT_PUBLIC_FIREBASE_API_KEY=…
NEXT_PUBLIC_FIREBASE_PROJECT_ID=chatcart-ug
NEXT_PUBLIC_FCM_VAPID_KEY=…
```

Backend – Render
- Use `backend/render.yaml`
- add secrets: DATABASE_URL (Neon), JWT_SECRET, R2_*, OPENAI_API_KEY
- Build: `pnpm install && pnpm prisma generate && pnpm build`
- Start: `node dist/main.js`
- Health: /api

DB – Neon
```
# set DATABASE_URL then:
pnpm --filter backend prisma migrate deploy
pnpm --filter backend prisma:seed
```

Storage – Cloudflare R2
- Bucket: chatcart
- CORS: *
- Public: https://cdn.chatcart.com

## PWA
- manifest at /manifest
- SW at /sw.js – auto registered via <PWA/>
- icons: /icon-192.png /icon-512.png /icon-maskable.png
- OG: /og.png

## Maps
- Leaflet + OSM, zero cost
- Component: <Map lat={-0.607} lng={30.654} />
- Tiles: https://{s}.tile.openstreetmap.org

## FCM
- Web: `initFCM()` in PushPrompt
- Server: POST /api/notifications via Firebase Admin (add FCM_SERVER_KEY)
- VAPID key in .env

## API wiring (done)
- `lib/api.ts` – typed, ISR 60s
- `app/page.tsx` – async SSR, fallback mock
- `app/listings/[slug]/page.tsx` – getListingBySlug(), ISR
- Chat: Socket.IO client ready at WS_URL /chat

## Cost
Vercel $0 • Render $7 • Neon $0 • R2 ~$1 • Cloudflare $0 • FCM $0 → ~$8/mo start

## Checklists
- [ ] ENV prod keys
- [ ] prisma migrate deploy
- [ ] Set R2 CORS
- [ ] Vercel domain chatcart.com
- [ ] Cloudflare DNS + CDN
- [ ] FCM VAPID + service worker
- [ ] Test: AI post, chat, search “Used Toyota Premio under UGX 30M in Mbarara”
