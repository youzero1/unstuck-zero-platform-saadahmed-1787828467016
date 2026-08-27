#!/bin/bash
# SUMMON deploy script — always deploys to PRODUCTION via prebuilt
# Usage: ./scripts/deploy.sh [commit message]

set -e

MSG="${1:-deploy: update}"

if [ -z "$VERCEL_TOKEN" ]; then
  echo "Missing VERCEL_TOKEN. Export it before deploying."
  exit 1
fi

# Ensure git user is set (prevents "no git user" errors)
git config user.name "UB17" 2>/dev/null
git config user.email "ub17bot@gmail.com" 2>/dev/null

echo "📦 Building..."
npm run build

echo "📦 Committing..."
git add -A
git commit -m "$MSG" 2>/dev/null || echo "Nothing to commit"

echo "🚀 Pushing to GitHub..."
git push origin main 2>/dev/null || echo "Push failed (non-fatal)"

echo "🏗️ Preparing Vercel build output..."
npx vercel build --prod --yes --token "$VERCEL_TOKEN"

echo "🔥 Deploying to PRODUCTION..."
npx vercel deploy --prod --prebuilt --yes --token "$VERCEL_TOKEN" 2>&1

echo ""
echo "✅ Done! Live at https://summon.dev"
