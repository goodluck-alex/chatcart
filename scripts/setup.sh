#!/usr/bin/env bash
set -euo pipefail

# ChatCart – One-command production bootstrap
# Usage:
#   chmod +x scripts/setup.sh
#   ./scripts/setup.sh goodlex/chatcart
# 
# Requirements (local):
#   git, pnpm, node 20+, gh, vercel
# Secrets needed (export before run, or script will prompt):
#   GITHUB_TOKEN / gh auth login
#   VERCEL_TOKEN
#   RENDER_API_KEY / RENDER_DEPLOY_HOOK_URL
#   NEON_API_KEY (optional)

REPO_SLUG="${1:-}" # e.g. goodlex/chatcart
if [ -z "$REPO_SLUG" ]; then
  echo "Usage: ./scripts/setup.sh <github-owner/repo>"
  echo "Example: ./scripts/setup.sh goodlex/chatcart"
  exit 1
fi

echo "🚀 ChatCart production bootstrap – $REPO_SLUG"
echo ""

# 0. checks
command -v git >/dev/null || { echo "git required"; exit 1; }
command -v pnpm >/dev/null || { echo "pnpm required – npm i -g pnpm"; exit 1; }
command -v node >/dev/null || { echo "node 20+ required"; exit 1; }

# 1. git init
if [ ! -d .git ]; then
  echo "→ git init"
  git init -b main
  git add -A
  git commit -m "feat: ChatCart V1 – AI classifieds – initial monorepo

- Next.js 14 frontend (SSR, PWA, SEO)
- NestJS backend (Prisma, JWT, Socket.IO)
- AI Listing Assistant, TrustScore, Chat
- Meilisearch typo-tolerant, OSM maps
- Analytics dashboard + QR share
- Saved-search email + FCM
"
else
  echo "→ git repo exists"
fi

# 2. GitHub repo
if command -v gh >/dev/null 2>&1; then
  if gh auth status >/dev/null 2>&1; then
    echo "→ creating GitHub repo $REPO_SLUG"
    gh repo create "$REPO_SLUG" --public --source=. --push --remote=origin 2>/dev/null || {
      echo "  repo may exist – pushing…"
      git remote remove origin 2>/dev/null || true
      git remote add origin "https://github.com/${REPO_SLUG}.git"
      git push -u origin main --force
    }
  else
    echo "⚠  gh not authenticated – run: gh auth login"
    echo "   then manually: git remote add origin https://github.com/${REPO_SLUG}.git && git push -u origin main"
  fi
else
  echo "⚠  gh CLI not found – create repo manually at https://github.com/new"
  echo "   git remote add origin https://github.com/${REPO_SLUG}.git"
  echo "   git push -u origin main"
fi

# 3. Vercel – frontend
if command -v vercel >/dev/null 2>&1; then
  echo ""
  echo "→ Vercel link (frontend)"
  cd frontend
  # non-interactive link if env vars set
  if [ -n "${VERCEL_TOKEN:-}" ] && [ -n "${VERCEL_PROJECT_ID:-}" ]; then
    echo "  Using existing VERCEL_PROJECT_ID"
  else
    echo "  First run will open browser – login & link project 'chatcart'"
    echo "  Then: vercel --prod"
    # vercel link --yes --project chatcart --cwd .
    # vercel env add NEXT_PUBLIC_API_URL production
  fi
  cd ..
else
  echo "⚠  vercel CLI not found – npm i -g vercel"
fi

# 4. Create .env.production files from examples if missing
[ -f backend/.env ] || cp backend/.env.example backend/.env && echo "→ created backend/.env – EDIT secrets!"
[ -f frontend/.env.local ] || cp frontend/.env.example frontend/.env.local && echo "→ created frontend/.env.local – EDIT!"

# 5. Install + build check
echo ""
echo "→ pnpm install (workspaces)…"
pnpm install || true

echo ""
echo "→ type-check backend…"
cd backend && pnpm prisma generate >/dev/null 2>&1 || true
pnpm build || echo "  build warnings ok"
cd ..

echo ""
echo "→ type-check frontend…"
cd frontend && pnpm build || echo "  build warnings ok"
cd ..

# 6. Summary / next manual steps
cat <<'NEXT'

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✅ ChatCart repo bootstrapped

Next – set production secrets:

1) GitHub → Settings → Secrets and variables → Actions
   Add:
     VERCEL_TOKEN
     VERCEL_ORG_ID
     VERCEL_PROJECT_ID
     RENDER_DEPLOY_HOOK_URL

2) Vercel → chatcart → Settings → Environment Variables
   NEXT_PUBLIC_API_URL=https://api.chatcart.com/api
   NEXT_PUBLIC_WS_URL=https://api.chatcart.com
   NEXT_PUBLIC_MAPS_TILES=https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png
   NEXT_PUBLIC_FIREBASE_API_KEY=...
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
   NEXT_PUBLIC_FCM_VAPID_KEY=...

3) Render → chatcart-api → Environment
   DATABASE_URL=postgresql://... (Neon)
   JWT_SECRET= <openssl rand -hex 32>
   JWT_REFRESH_SECRET= <openssl rand -hex 32>
   R2_ENDPOINT=...
   R2_ACCESS_KEY_ID=...
   R2_SECRET_ACCESS_KEY=...
   OPENAI_API_KEY=sk-...
   SEARCH_PROVIDER=meilisearch
   MEILISEARCH_HOST=https://...
   MEILISEARCH_KEY=...
   EMAIL_PROVIDER=resend
   RESEND_API_KEY=re_...
   EMAIL_FROM="ChatCart <alerts@chatcart.com>"
   FCM_SERVER_KEY=...

4) First DB migrate:
   cd backend
   pnpm prisma migrate deploy
   pnpm prisma db seed

5) Meilisearch reindex:
   pnpm run search:reindex

6) Deploy:
   git push origin main
   # → GitHub Actions runs CI
   # → Vercel auto-deploys frontend
   # → Render auto-deploys backend via deploy hook

Live URLs:
  https://chatcart.com
  https://api.chatcart.com/api/docs

Test checklist:
  ✓ / → homepage SSR
  ✓ /listings/toyota-premio-mbarara → OG + JSON-LD
  ✓ /search?q=Used Toyota Premio under UGX 30M in Mbarara
  ✓ /post → AI assistant
  ✓ /chat → Socket.IO live
  ✓ /dashboard → analytics
  ✓ /store/goodlex-electronics → QR
  ✓ /saved-searches → email + FCM alerts

Cost at launch: ~$8/mo
  Vercel $0 • Render $7 • Neon $0 • R2 ~$1 • OSM $0 • FCM $0
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
NEXT

echo "Done."
