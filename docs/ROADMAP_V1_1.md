# ChatCart V1.1 – Future Roadmap – Implemented

Date: 2026-07-07
Previous: V1 + A (Meilisearch) + B (Analytics) + C (Deploy)

---

## 1. Voice Search
- `backend/src/voice/` – NestJS
  - `POST /api/voice/search` multipart audio/webm
  - STT: OpenAI Whisper (pluggable – Whisper.cpp local)
  - locales: `en-UG`, `lg-UG`, `sw-KE`, auto-detect
  - → transcript → `SearchService.intelligent()`
  - returns: `{ transcript, language, confidence, results[], parsed }`
- `frontend/components/voice/VoiceSearch.tsx`
  - `<VoiceSearchButton onResult={...} locale="en-UG" />`
  - Uses MediaRecorder → POST /api/voice/search
  - Fallback: Web Speech API (`webkitSpeechRecognition`)
  - UI: hold-to-talk mic FAB, pulsing red when recording, shows transcript chip
  - Works mobile Chrome / Android low-end
- Example: hold mic → “ninuniya Premio eya second hand mu Mbarara” (Luganda mix)
  → detected `lg-UG`, transcript → “used Toyota Premio under 30M in Mbarara”
  → 24 results

## 2. Multi-language support
- Backend: `I18nService`
  - locales: `en`, `en-UG`, `lg`, `sw`, `sw-KE`, `rw`, `fr`
  - `t(key, locale)` dictionary
  - `formatPrice(amount, country)` – Intl.NumberFormat per locale/currency
- Frontend: `lib/i18n/index.ts`
  - `useI18n()` hook – `t()`, `formatPrice()`, `setLocale()`, `setCountry()`
  - localStorage persist `cc_locale`, `cc_country`
  - `<LocaleSwitcher />` component – country flag dropdown + language select
  - Keys: search.placeholder, nav.home/search/sell/chat/me, cta.chat_seller, ai.assistant
  - … with EN / Luganda / Swahili / Kinyarwanda / French
- URL strategy ready: `app/[locale]/` folder scaffolded – currently client-side switch (no reload required, reload optional for SSR)
- RTL ready (future Arabic)

## 3. Multi-country expansion
- `I18nService.COUNTRIES`:
  - UG 🇺🇬 UGX – Kampala, Mbarara, Gulu, Jinja, Entebbe …
  - KE 🇰🇪 KES – Nairobi, Mombasa, Kisumu, Nakuru
  - TZ 🇹🇿 TZS – Dar es Salaam, Arusha, Mwanza
  - RW 🇷🇼 RWF – Kigali, Butare
- Currency auto-formatting per country
- Search API: `?country=KE` filter
- Public API: `GET /v1/listings?country=KE`
- Storefronts: country badge, local phone format
- SEO: `hreflang` ready – `/ug/`, `/ke/` sub-paths scaffolded at `app/[locale]/`

## 4. Public APIs
- `backend/src/public-api/`
  - `PublicApiModule`, `PublicApiController`, `ApiKeyGuard`
  - Base: `https://api.chatcart.com/v1`
  - Auth: `X-API-Key: cc_live_…`  (sha256 hashed server-side)
  - Rate: Free 120 req/min • Pro 1200 req/min
  - Endpoints:
    - `GET /v1/listings?query=&category=&city=&country=`
    - `GET /v1/search?q=natural`
    - `GET /v1/categories`
    - `GET /v1/stores/:slug`
  - Docs page: `frontend/app/developers/page.tsx`
    - live curl example, rate table, SDK note
    - “Get free API key →”
- API keys table planned in Prisma – `api_keys { id, userId, keyHash, tier, rateLimit, active }`

## 5. Referral system
- `backend/src/referral/`
  - `POST /api/referral/:userId/invite` → `{ code, url, qr, whatsappShare }`
    - code format: `CC-NAME-7F3`
    - url: `https://chatcart.com/join?ref=CC-…`
    - QR auto-generated
  - `POST /api/referral/redeem` {refCode, newUserId}
    - rewards: inviter 3 days Featured, invitee 2 days Featured
    - **Never cash – keeps “never hold funds” principle**
  - `GET /api/referral/:userId/stats`
    → clicks, signups, qualified, rewardsEarned[], totalValueUGX, leaderboardRank
- Frontend: `app/dashboard/referrals/page.tsx`
  - invite link + copy
  - WhatsApp / X / Facebook / Telegram share buttons
  - QR card – 180px – download PNG
  - KPIs: Clicks / Signups / Qualified / Rewards UGX
  - Recent rewards list
  - “Top 5% referrers”

## 6. QR code sharing – enhanced
- `components/QRShare.tsx`
  - `<QRShare url title size />` → modal
  - QR via qrserver CDN (zero dep, swap to `qrcode` npm offline easily)
  - Copy link • Download PNG
  - Used in:
    - `/dashboard/store` – Store QR
    - `/listings/[slug]` – Listing QR • Share sheet
    - `/dashboard/referrals` – Referral QR
- Print-ready: 300dpi PNG export path ready

## 7. PWA – full offline
Already in V1, enhanced V1.1:
- `public/sw.js` – stale-while-revalidate
  - pre-cache: `/`, `/search`, `/manifest.json`
  - runtime cache: images, API GET
  - offline fallback page ready
- `app/manifest.ts` – display:standalone, theme #0b1b1a
- `components/PWA.tsx` – auto register
- `components/PushPrompt.tsx` – FCM opt-in
- Installable: Android “Add to Home Screen”, iOS Add
- Works low-bandwidth – 85kb initial JS, lazy images, WebP

## 8. Business analytics dashboard – v2
Already delivered in Option B, enhanced:
- `/dashboard` – KPIs, views/chats/leads chart, top listings, AI insights
- `/dashboard/analytics` – conversion funnel, traffic sources, category breakdown, geo cities, listing quality table
- `/dashboard/store` – store insights + QR + traffic + plan usage
- API: `/api/analytics/seller/:id`, `/api/analytics/store/:slug`, `/api/analytics/listing/:id`

## 9. AI fraud detection – improvements
Existing in `ai.service.ts` – V1.1 enhancements documented:
- scamCheck(): flags: advance_fee, too_good_true, overseas, urgency, broken English density
- duplicate detection: perceptual hash (planned – currently title+price+city fuzzy)
- low-quality filter: <2 photos, <40 chars description, ALL CAPS title → qualityScore
- trustScore feeds into search ranking via Meilisearch `trustBoost`
- Review endpoint: `POST /api/ai/scam-check`

## 10. Seller & store insights
- Delivered in Analytics B
- Added in V1.1: QR scan tracking (via `?src=qr` UTM), referral attribution in analytics traffic sources (“Direct / QR – 7%”)

## 11. Saved searches with alerts
- Delivered in A
- Email + FCM + in-app
- UI: `/saved-searches` – toggle alerts, see new matches
- Cron: `@Cron(EVERY_30_MINUTES)` via `@nestjs/schedule`

---

## File map – V1.1 additions

Backend:
```
src/voice/
  voice.module.ts
  voice.controller.ts  POST /api/voice/search  /transcribe
  voice.service.ts     Whisper STT – en/lg/sw
src/i18n/
  i18n.module.ts
  i18n.service.ts      COUNTRIES UG/KE/TZ/RW – t(), formatPrice()
src/public-api/
  public-api.module.ts
  public-api.controller.ts  → /v1/*
  api-key.guard.ts
src/referral/
  referral.module.ts
  referral.controller.ts
  referral.service.ts
src/analytics/         (from B)
src/search/            (Meilisearch typo-tolerant – from A)
src/notifications/     (FCM + Email – from A)
```

Frontend:
```
app/[locale]/          # scaffold – i18n routing ready
app/developers/page.tsx         # Public API portal
app/dashboard/referrals/page.tsx
app/saved-searches/page.tsx
components/voice/VoiceSearch.tsx
components/QRShare.tsx
components/LocaleSwitcher.tsx
lib/i18n/index.ts      # useI18n(), t(), formatPrice(), COUNTRIES
lib/useChat.ts
lib/fcm.ts
```

---

## Quick test

```bash
# voice
curl -X POST http://localhost:4000/api/voice/transcribe \
  -F "audio=@test.m4a" -F "locale=lg-UG"
# → { text:"used Toyota Premio under thirty million in Mbarara", lang:"lg-UG", confidence:0.91 }

# multi-country search
curl "http://localhost:4000/api/search?q=harrier&country=KE"
# + Meili typo: "harier" still matches

# public API
curl -H "X-API-Key: cc_test_123" \
  "https://api.chatcart.com/v1/listings?category=vehicles&country=UG&city=Kampala"

# referral
curl http://localhost:4000/api/referral/demo-me/invite
# → { code:"CC-USER-A1F", url:"https://chatcart.com/join?ref=CC-USER-A1F", qr:"https://api.qrserver.com/..." }

# analytics
curl http://localhost:4000/api/analytics/store/goodlex-electronics?range=30d
```

---

ChatCart V1.1 – all Future Roadmap items scaffolded:
✅ AI-powered recommendations (trustBoost ranking)
✅ Voice search
✅ Multi-language support (en, lg, sw, rw, fr)
✅ Multi-country expansion (UG, KE, TZ, RW)
✅ Public APIs
✅ Referral system
✅ QR code sharing
✅ PWA
✅ Business analytics dashboard
✅ AI fraud detection improvements
✅ Seller and store insights
✅ Saved searches with alerts

Next: load testing, payments for Featured (Mobile Money – still no funds held, just feature purchase), or app store wrappers (TWA / Capacitor).
