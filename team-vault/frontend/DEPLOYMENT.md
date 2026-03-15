# Joy Password Manager - Frontend Deployment Guide

## 🚀 VPS Deployment Instructions

### Prerequisites
- Node.js 18+ installed on VPS
- Web server (Apache/Nginx) configured
- Domain pointed to VPS

### Step 1: Build for Production
```bash
cd frontend
npm install
npm run build
```

### Step 2: Configure API for Production
Update `vite.config.js` to point to your production backend:
```javascript
export default defineConfig({
  plugins: [react()],
  preview: {
    port: 3000,
    host: true,
    proxy: {
      '/api': {
        target: 'https://your-domain.com/api',  // Update this!
        changeOrigin: true
      }
    }
  }
})
```

### Step 3: Deploy Files
Option A: Using the deployment script
```bash
chmod +x deploy.sh
./deploy.sh
```

Option B: Manual deployment
```bash
# Upload dist/ folder contents to your web server
rsync -av dist/ user@your-vps:/var/www/html/
```

### Step 4: Web Server Configuration

#### Apache (.htaccess included automatically)
- Handles React Router
- Security headers included
- SPA routing support

#### Nginx Configuration
```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /var/www/html;
    index index.html;

    # React Router support
    location / {
        try_files $uri $uri/ /index.html;
    }

    # API proxy
    location /api {
        proxy_pass http://localhost:4000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # Static files caching
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

### Step 5: Test Deployment
1. Visit your domain
2. Test login functionality
3. Verify API calls work
4. Check all features

### Security Recommendations
- Use HTTPS (SSL certificate)
- Enable firewall
- Regular updates
- Backup database

### Troubleshooting
- **404 errors**: Check web server config
- **API errors**: Verify backend URL
- **Blank pages**: Check console for errors
- **Permission denied**: Check file permissions

### Production API URL
Remember to update your backend CORS settings to allow your frontend domain!
