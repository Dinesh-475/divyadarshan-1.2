#!/bin/bash
# ============================================================
# DivyaDarshan Integration Package — File Copy Script
# Run this ONCE from inside the DivyaDarshan_Integration_Package folder
# Usage: bash setup.sh
# ============================================================

SRC="../updated_dashboard_with_expanded_temples_and_feedback"
TEMPLE_SRC="$SRC/temple-self-registration-platform"
DEST_PAGES="./pages"
DEST_ASSETS="./assets"

echo "🛕 DivyaDarshan Integration Package Setup"
echo "=========================================="

# Create directories if not exist
mkdir -p "$DEST_PAGES" "$DEST_ASSETS"

# Copy main dashboard (the big one)
echo "📄 Copying main dashboard (index.html)..."
cp "$SRC/code.html" "$DEST_PAGES/index.html"

# Copy temple registration form
echo "📄 Copying register_temple.html..."
cp "$TEMPLE_SRC/register_temple.html" "$DEST_PAGES/register_temple.html"

# Copy temple admin panel
echo "📄 Copying temple_admin.html..."
cp "$TEMPLE_SRC/temple_admin.html" "$DEST_PAGES/temple_admin.html"

# Copy temple admin login
echo "📄 Copying temple_admin_login.html..."
cp "$TEMPLE_SRC/temple_admin_login.html" "$DEST_PAGES/temple_admin_login.html"

# Copy microsite shell
echo "📄 Copying microsite_shell.html..."
cp "$TEMPLE_SRC/microsite_shell.html" "$DEST_PAGES/microsite_shell.html"

# Copy all temple image assets
echo "🖼️  Copying temple images..."
cp "$SRC/assets/"*.png "$DEST_ASSETS/" 2>/dev/null || echo "  (no PNG files found in assets)"

echo ""
echo "✅ All files copied successfully!"
echo ""
echo "📁 Package structure:"
echo "   pages/index.html              ← Main dashboard (all features)"
echo "   pages/admin_login.html        ← Admin login"
echo "   pages/temple_admin_login.html ← Temple admin login"
echo "   pages/travel_planner_ai.html  ← AI Travel Planner"
echo "   pages/register_temple.html    ← Temple registration"
echo "   pages/temple_admin.html       ← Temple admin panel"
echo "   pages/microsite_shell.html    ← Temple microsite"
echo "   assets/                       ← Temple images"
echo ""
echo "🚀 To open in browser: open pages/index.html"
echo "🌐 To serve locally:   npx serve . (then visit http://localhost:3000/pages/index.html)"
