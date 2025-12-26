# SwanyThree Pro LIVE - Deployment Guide

## Prerequisites

- Node.js 20+ installed
- PostgreSQL database (or Supabase account)
- Stripe account for payments
- OpenRouter API key for AI features
- Domain name with SSL certificate

## Quick Start (Development)

```bash
# Clone and install
cd swanythree-platform
npm install

# Configure environment
cp config/.env.example .env
# Edit .env with your configuration

# Run database migrations
npm run db:migrate

# Start development server
npm run dev
```

## Production Deployment

### Option 1: Deploy to Railway

1. Create a new Railway project
2. Connect your GitHub repository
3. Add environment variables from `.env.example`
4. Railway will auto-detect Node.js and deploy

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login and deploy
railway login
railway init
railway up
```

### Option 2: Deploy to Vercel

1. Install Vercel CLI: `npm i -g vercel`
2. Run `vercel` in the project directory
3. Configure environment variables in Vercel dashboard

### Option 3: Deploy to DigitalOcean App Platform

1. Create a new App in DigitalOcean
2. Connect your GitHub repository
3. Configure build command: `npm run build`
4. Configure run command: `npm start`
5. Add environment variables

### Option 4: Deploy with Docker

```dockerfile
# Dockerfile
FROM node:20-alpine

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .

EXPOSE 3000
CMD ["npm", "start"]
```

```bash
# Build and run
docker build -t swanythree-pro .
docker run -p 3000:3000 --env-file .env swanythree-pro
```

## Database Setup

### Using Supabase

1. Create a new Supabase project
2. Go to SQL Editor
3. Run the schema from `database/schema.sql`
4. Copy your project URL and keys to `.env`

### Using PostgreSQL

```bash
# Create database
createdb swanythree_pro

# Run migrations
psql swanythree_pro < database/schema.sql
```

## Stripe Configuration

1. Create a Stripe account at https://stripe.com
2. Create products and prices:
   - Pro Monthly: $19.99/month
   - Pro Yearly: $199.99/year
   - Enterprise Monthly: $99.99/month
   - Enterprise Yearly: $999.99/year
3. Copy price IDs to `.env`
4. Set up webhook endpoint: `https://your-domain.com/webhooks/stripe`
5. Configure webhook events:
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.paid`
   - `invoice.payment_failed`

## TURN Server Setup (Optional but Recommended)

For reliable WebRTC connections behind firewalls:

```bash
# Using Coturn
apt-get install coturn

# Configure /etc/turnserver.conf
listening-port=3478
tls-listening-port=5349
fingerprint
use-auth-secret
static-auth-secret=your-secret
realm=your-domain.com
cert=/path/to/cert.pem
pkey=/path/to/key.pem

# Start service
systemctl start coturn
```

## SSL/HTTPS Setup

WebRTC requires HTTPS in production. Options:

1. **Cloudflare** (recommended): Free SSL with CDN
2. **Let's Encrypt**: Free certificates with certbot
3. **Railway/Vercel**: Automatic SSL included

## Environment Variables Checklist

- [ ] `NODE_ENV=production`
- [ ] `APP_URL` - Your production domain
- [ ] `JWT_SECRET` - Generate secure random string
- [ ] `SUPABASE_URL` and keys configured
- [ ] `STRIPE_SECRET_KEY` - Production key (starts with `sk_live_`)
- [ ] `STRIPE_WEBHOOK_SECRET` - From Stripe dashboard
- [ ] All `STRIPE_*_PRICE_ID` values set
- [ ] `OPENROUTER_API_KEY` configured

## Monitoring & Logging

### Health Check Endpoint
```
GET /health
```

Returns:
```json
{
  "status": "healthy",
  "version": "1.0.0",
  "uptime": 12345
}
```

### Recommended Monitoring Services
- **Uptime**: Better Uptime, Pingdom
- **Errors**: Sentry
- **Logs**: LogDNA, Papertrail
- **Metrics**: Datadog, New Relic

## Scaling Considerations

1. **WebSocket Scaling**: Use Redis for pub/sub across instances
2. **Database**: Enable connection pooling (PgBouncer)
3. **Media Storage**: Use S3/Cloudflare R2 for recordings
4. **CDN**: CloudFlare for static assets and edge caching

## Security Checklist

- [ ] HTTPS enabled
- [ ] Environment variables secured
- [ ] Rate limiting configured
- [ ] CORS origins restricted
- [ ] Helmet security headers enabled
- [ ] Input validation on all endpoints
- [ ] SQL injection prevention (parameterized queries)
- [ ] XSS protection

## Troubleshooting

### WebSocket Connection Issues
- Check CORS configuration
- Ensure WebSocket upgrade headers allowed
- Verify proxy configuration passes WebSocket traffic

### Video Not Loading
- Check browser console for CORS errors
- Verify TURN server credentials
- Test with Chrome WebRTC internals: `chrome://webrtc-internals/`

### Stripe Webhooks Failing
- Verify webhook secret matches
- Check webhook endpoint is publicly accessible
- Review Stripe dashboard for error logs

## Support

- Documentation: https://docs.swanythree.live
- Issues: https://github.com/swanythree/pro-live/issues
- Email: support@swanythree.live
