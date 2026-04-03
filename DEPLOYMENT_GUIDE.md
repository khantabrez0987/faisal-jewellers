# 🚀 Deployment Guide - Radimade Jewelry

Complete guide to deploying your e-commerce website to production.

## Option 1: Vercel (Recommended - Easiest)

Vercel is the company behind Next.js and provides the smoothest deployment experience.

### Steps:

1. **Create Vercel Account**
   - Go to https://vercel.com
   - Sign up with GitHub, GitLab, or email

2. **Push Code to GitHub**
   ```bash
   cd /Users/tabrezkhan/jew
   git add .
   git commit -m "Initial commit - Radimade Jewelry website"
   git push origin main
   ```

3. **Deploy with Vercel**
   - Visit https://vercel.com/new
   - Import your GitHub repository
   - Click "Deploy"
   - Done! Your site is live in seconds

4. **Set Custom Domain**
   - In Vercel dashboard: Settings → Domains
   - Add your domain (e.g., radimade.com)
   - Follow DNS instructions

### Environment Variables on Vercel:
1. Go to Settings → Environment Variables
2. Add variables from `.env.local`:
   ```
   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
   STRIPE_SECRET_KEY
   NEXT_PUBLIC_SMTP_EMAIL
   SMTP_PASSWORD
   ```

**Pros:** Free tier, automatic HTTPS, CDN worldwide, auto-deploys
**Cons:** None for small sites

---

## Option 2: Netlify

### Steps:

1. **Push to GitHub** (same as above)

2. **Connect to Netlify**
   - Go to https://netlify.com
   - Click "New site from Git"
   - Select GitHub and your repository
   - Build command: `npm run build`
   - Publish directory: `.next`

3. **Deploy**
   - Click Deploy
   - Wait 2-3 minutes
   - Your site is live!

4. **Add Custom Domain**
   - Domain settings → Add domain
   - Update DNS records

**Pros:** Easy setup, good documentation
**Cons:** Slightly slower than Vercel

---

## Option 3: Railway.app

### Steps:

1. **Create Account**
   - Go to https://railway.app
   - Sign in with GitHub

2. **Create New Project**
   - Click "New Project" → "Deploy from GitHub"
   - Select your repository
   - Railway auto-detects Next.js

3. **Deploy**
   - Click "Deploy"
   - Wait for build
   - Site is live!

4. **Add Domain**
   - Settings → Domain

**Cost:** Free tier available, then $5/month minimum

---

## Option 4: DigitalOcean App Platform

### Steps:

1. **Create DigitalOcean Account**
   - https://digitalocean.com
   - Free $100 credit for new users

2. **Create App**
   - Apps → Create App
   - Connect GitHub repository
   - Select branch: main

3. **Configure**
   - Build command: `npm run build`
   - Run command: `npm start`
   - Port: 3000

4. **Deploy & Domain**
   - Click Deploy
   - Add custom domain in settings

**Cost:** Starts around $12/month, includes database

---

## Option 5: Self-Hosted (Advanced)

For full control over your server.

### Using AWS:

```bash
# 1. Create EC2 instance (Ubuntu 22.04)
# 2. SSH in:
ssh -i your-key.pem ubuntu@your-instance-ip

# 3. Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# 4. Clone repository
git clone https://github.com/yourusername/jew.git
cd jew

# 5. Install and build
npm install
npm run build

# 6. Install PM2 (process manager)
sudo npm install -g pm2

# 7. Start application
pm2 start npm --name "radimade" -- start

# 8. Set up Nginx (reverse proxy)
sudo apt-get install nginx
# Configure /etc/nginx/sites-available/default

# 9. Add SSL with Let's Encrypt
sudo certbot certonly --standalone -d yourdomain.com
```

### Nginx Config Example:
```nginx
server {
    listen 443 ssl;
    server_name yourdomain.com;
    
    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

**Cost:** EC2 free tier for 12 months, then ~$10-20/month

---

## Pre-Deployment Checklist

- [ ] All products updated in mockProducts.ts
- [ ] Store name and info in .env.local
- [ ] Contact email configured
- [ ] Product images working and optimized
- [ ] Logo/branding customized
- [ ] Test shopping flow locally
- [ ] npm run build succeeds
- [ ] No console errors
- [ ] Mobile responsive checked
- [ ] Contact form ready

---

## Domain Name Setup

### Register Domain

Options:
- Namecheap (cheap, good support)
- GoDaddy (popular, lots of add-ons)
- Cloudflare Registrar (transparent pricing)
- Google Domains (simple)

### Connect to Vercel

1. Buy domain (or transfer existing)
2. In Vercel dashboard: Settings → Domains
3. Add your domain
4. Vercel shows you nameserver details
5. Update nameservers at your registrar
6. Wait 24-48 hours for DNS propagation

### Setup Email (Optional)

For professional emails:
- Gmail for Business: $6/user/month
- Zoho Mail: Free for up to 5 users
- ProtonMail: $4/month for custom domain
- Mailgun: For transactional emails

---

## Post-Deployment

### Monitor Your Site

**Track Performance:**
```bash
npm install vercel -g
vercel analytics
```

**Monitor Errors:**
- Vercel: Deployments → build logs
- Sentry: (for error tracking) sentry.io

### Backups

Ensure your code is backed up:
- GitHub automatically backs up your code
- .env.local is NOT in git (good!)
- Consider database backups if you add a database

### Updates & Maintenance

```bash
# Keep dependencies up to date
npm outdated                    # Check for updates
npm update                       # Update packages
npm audit                        # Check security

# Deploy updates
git commit -am "Update dependencies"
git push origin main
# Vercel auto-deploys!
```

---

## Security Best Practices

1. **HTTPS Only**
   - All deployments (Vercel, Netlify, etc.) include free SSL/TLS
   - Disable HTTP in production

2. **Environment Variables**
   - Never commit `.env.local`
   - Add to `.gitignore` (already done)
   - Set in hosting platform's dashboard

3. **Headers**
   - Add security headers (next.config.ts)
   - Set CSP (Content Security Policy)

4. **Rate Limiting**
   - Consider Cloudflare for DDoS protection
   - Rate limit API endpoints

### next.config.ts Security Headers:
```typescript
async headers() {
  return [
    {
      source: '/(.*)',
      headers: [
        {
          key: 'X-Content-Type-Options',
          value: 'nosniff',
        },
        {
          key: 'X-Frame-Options',
          value: 'DENY',
        },
        {
          key: 'X-XSS-Protection',
          value: '1; mode=block',
        },
      ],
    },
  ];
}
```

---

## Troubleshooting Deployment

### Site shows "404 Not Found"
- Check that build succeeded
- Verify environment variables are set
- Check application logs

### Slow page loads
- Optimize images
- Add caching headers
- Consider CDN (Cloudflare, CloudFront)

### Contact form not working
- Check API endpoint logs
- Verify email provider configured
- Test with curl:
```bash
curl -X POST https://yourdomain.com/api/contact \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@test.com","subject":"Test","message":"Hello"}'
```

### Build failures
- Check `npm run build` locally
- Review deployment logs
- Check Node.js version match

---

## Estimated Costs

| Platform | Cost | Notes |
|----------|------|-------|
| Vercel | Free-$20/mo | Best for Next.js, recommended |
| Netlify | Free-$20/mo | Good alternative to Vercel |
| Railway | Free-$7+/mo | Affordable, simple |
| DigitalOcean | $12-30/mo | More control, includes database |
| AWS | Free year, then ~$10+/mo | Most flexible |

**Recommendation:** Start with Vercel free tier, upgrade only when needed.

---

## Next: Add Payment Processing

After deploying, consider adding:

### Stripe Integration
```bash
npm install @stripe/react-js stripe
```

### PayPal Integration
```bash
npm install @paypal/checkout-server-sdk
```

See payment documentation for integration steps.

---

## Support

- Vercel Support: https://vercel.com/help
- Next.js Discord: https://discord.gg/bUG2bvbtHy
- Stack Overflow: Tag with `next.js`

---

## Quick Command Reference

```bash
# Local development
npm run dev

# Production build
npm run build

# Test production build locally
npm start

# Check for errors
npm run lint

# Update dependencies
npm update

# See what's new
npm outdated

# Check security issues
npm audit
```

---

**Ready to deploy?** Start with Option 1 (Vercel) for the smoothest experience! 🚀
