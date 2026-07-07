# ChatCart Deployment

Frontend: Vercel
- Framework: Next.js
- Build: pnpm build
- Env: NEXT_PUBLIC_API_URL=https://api.chatcart.com/api

Backend: Render / Railway
- Start: pnpm run start:prod
- Health: /api
- Env: DATABASE_URL, JWT_SECRET, R2_*, OPENAI_API_KEY

DB: Neon PostgreSQL
- Run: pnpm prisma migrate deploy
- Seed: pnpm prisma db seed

Storage: Cloudflare R2
- Bucket: chatcart
- Public: https://cdn.chatcart.com

CDN: Cloudflare in front of Vercel + R2

FCM: Firebase project chatcart-ug

Maps: OpenStreetMap tiles – no key

Costs (month 1):
Vercel $0, Render $7, Neon $0, R2 ~$1, Cloudflare $0, FCM $0 → ~$8/mo
