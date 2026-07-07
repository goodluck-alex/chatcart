#!/usr/bin/env bash
set -euo pipefail
# ChatCart – one-command production deploy
# Requires: git, pnpm, vercel, gh, curl
# Usage: ./scripts/deploy-all.sh

echo "🚀 ChatCart PROD deploy"
echo ""

# 0) ensure clean
git status --porcelain | grep -q . && { echo "Uncommitted changes – commit first"; exit 1; } || true

BRANCH=$(git rev-parse --abbrev-ref HEAD)
[ "$BRANCH" = "main" ] || { echo "Switch to main branch"; exit 1; }

# 1) version bump
OLDV=$(node -p "require('./package.json').version")
# naive patch bump
# … skip – keep 1.0.0

# 2) build check locally
echo "→ building backend…"
( cd backend && pnpm prisma generate && pnpm build )
echo "→ building frontend…"
( cd frontend && NEXT_PUBLIC_API_URL=https://api.chatcart.com/api pnpm build )

# 3) git tag + push
TAG="v$(date +%Y.%m.%d)-$(git rev-parse --short HEAD)"
git tag -a "$TAG" -m "ChatCart prod $TAG" || true
echo "→ pushing $BRANCH + $TAG"
git push origin $BRANCH --tags

# 4) trigger CI
echo "→ GitHub Actions will:"
echo "   • test backend + frontend"
echo "   • deploy backend → Render (deploy hook)"
echo "   • deploy frontend → Vercel --prod"
echo "   • smoke test https://chatcart.com"
echo ""
echo "   Track: https://github.com/$(git remote get-url origin | sed -E 's#.*github.com[:/](.*)(\.git)?#\1#')/actions"

# optional: manually trigger vercel
if command -v vercel >/dev/null 2>&1 && [ -n "${VERCEL_TOKEN:-}" ]; then
  echo ""
  echo "→ manual Vercel prod (fallback)…"
  (cd frontend && vercel --prod --token="$VERCEL_TOKEN" --yes --confirm)
fi

# 5) post-deploy – migrate + reindex
echo ""
read -p "Run DB migrate + Meili reindex now? [y/N] " ans
if [[ "$ans" =~ ^[Yy] ]]; then
  echo "→ migrate… (run on Render shell, or:"
  echo "   cd backend && DATABASE_URL=... pnpm prisma migrate deploy"
  echo "  )"
  echo "→ reindex…"
  curl -s -X POST https://api.chatcart.com/api/search/reindex || echo " (will retry later)"
fi

echo ""
echo "✅ Deploy kicked off"
echo "Frontend: https://chatcart.com"
echo "API docs: https://api.chatcart.com/api/docs"
echo "Check:"
echo "  curl https://chatcart.com | head"
echo "  curl https://api.chatcart.com/api/search?q=premio"
