#!/bin/bash

# Joy Password Manager - Frontend Deployment Script
# This script builds and deploys the frontend to VPS

echo "🚀 Starting Joy Password Manager Frontend Deployment..."

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Build for production
echo "🔨 Building for production..."
npm run build

# Create deployment directory
echo "📁 Preparing deployment files..."
mkdir -p deployment
cp -r dist/* deployment/
cp -r public deployment/

# Create .htaccess for proper routing
echo "⚙️ Creating .htaccess..."
cat > deployment/.htaccess << 'EOF'
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>

# Security headers
<IfModule mod_headers.c>
  Header always set X-Content-Type-Options nosniff
  Header always set X-Frame-Options DENY
  Header always set X-XSS-Protection "1; mode=block"
  Header always set Referrer-Policy "strict-origin-when-cross-origin"
</IfModule>
EOF

echo "✅ Build complete! Files ready in 'deployment' folder"
echo ""
echo "📋 Deployment Instructions:"
echo "1. Upload the 'deployment' folder contents to your VPS web directory"
echo "2. Make sure your backend API is accessible at the correct URL"
echo "3. Update the API proxy in vite.config.js if needed"
echo ""
echo "🌐 Your frontend will be accessible at your VPS domain!"
