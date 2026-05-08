#!/bin/bash
# ============================================================
# DivyaDarshan Integration Package — Backend Copy Script
# Run this ONCE from inside DivyaDarshan_Integration_Package/
# Usage: bash setup_backend.sh
# ============================================================

SRC_BACKEND="/Users/octane/Downloads/divyadarshan-main"

echo "🔧 Copying Backend Files..."
echo "=========================================="

mkdir -p backend/database backend/data

cp "$SRC_BACKEND/server.js"           backend/server.js
cp "$SRC_BACKEND/package.json"        backend/package.json
cp "$SRC_BACKEND/.env.example"        backend/.env.example
cp "$SRC_BACKEND/database/"*.sql      backend/database/
cp "$SRC_BACKEND/data/"*.json         backend/data/

echo "✅ Backend files copied!"
echo ""
echo "Next steps:"
echo "  1. cd backend"
echo "  2. cp .env.example .env"
echo "  3. Fill in your API keys in .env"
echo "  4. npm install"
echo "  5. npm run dev"
echo ""
echo "Server will start at: http://localhost:4005"
