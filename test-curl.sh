#!/bin/bash

# SUMMON API Test Script
# This replicates the working curl call and helps debug the 401 issue

SUPABASE_URL="https://gvfmzkqauusmunclnxur.supabase.co"
ANON_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imd2Zm16a3FhdXVzbXVuY2xueHVyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE1NTU1MTYsImV4cCI6MjA4NzEzMTUxNn0.6BbBFEmfyGUoyMUc2Pq1e_OMhjMQWsuvxdK0fx3jCbk"

echo "🧪 SUMMON API Debug Test"
echo "========================"
echo

echo "1. Testing debug-api-test function..."
curl -v -X POST "${SUPABASE_URL}/functions/v1/debug-api-test" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${ANON_KEY}" \
  -H "apikey: ${ANON_KEY}" \
  2>&1 | head -30

echo
echo "2. Testing generate-code-architect with minimal payload..."
curl -v -X POST "${SUPABASE_URL}/functions/v1/generate-code-architect" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${ANON_KEY}" \
  -H "apikey: ${ANON_KEY}" \
  -d '{
    "prompt": "Create a simple hello world page"
  }' \
  2>&1 | head -30

echo
echo "3. Testing generate-code-architect with approval flow..."
curl -v -X POST "${SUPABASE_URL}/functions/v1/generate-code-architect" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${ANON_KEY}" \
  -H "apikey: ${ANON_KEY}" \
  -d '{
    "prompt": "build it",
    "history": [
      {"role": "user", "content": "Create a simple todo app"},
      {"role": "assistant", "content": "I will create a simple todo app with the following features..."}
    ]
  }' \
  2>&1 | head -40

echo
echo "✅ Test completed. Check the responses above for 401 errors or other issues."