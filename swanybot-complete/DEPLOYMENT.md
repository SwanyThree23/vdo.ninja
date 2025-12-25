# SwanyBot Complete - Deployment Guide

This guide covers deploying SwanyBot Complete to production environments.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Local Development](#local-development)
- [Production Deployment](#production-deployment)
- [SSL Setup](#ssl-setup)
- [Monitoring](#monitoring)
- [Backup Procedures](#backup-procedures)
- [Troubleshooting](#troubleshooting)

## Prerequisites

### Required Software
- Docker 20.10+
- Docker Compose 2.0+
- Git

### Required Accounts/Keys
- Anthropic API Key (required)
- OpenRouter API Key (optional, for multi-model)
- Wisprflow API Key (optional)
- Domain name (for production)

### Hardware Requirements

| Environment | CPU | RAM | Storage |
|-------------|-----|-----|---------|
| Development | 2 cores | 4 GB | 20 GB |
| Production | 4+ cores | 8+ GB | 50+ GB |

## Local Development

### Quick Start

```bash
# Clone repository
git clone https://github.com/your-repo/swanybot-complete.git
cd swanybot-complete

# Setup environment
cp .env.example .env
# Edit .env with your API keys

# Run setup
make setup

# Start services
make dev
```

### Available Services

| Service | URL | Description |
|---------|-----|-------------|
| Frontend | http://localhost:3000 | Next.js UI |
| Backend | http://localhost:4000 | GraphQL API |
| AI Engine | http://localhost:8000 | FastAPI |
| n8n | http://localhost:5678 | Workflows |
| PostgreSQL | localhost:5432 | Database |

### Development Commands

```bash
# View logs
make logs

# Restart services
make restart

# Rebuild images
make build

# Run migrations
make migrate

# Clean up
make clean
```

## Production Deployment

### 1. Server Setup

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Clone repository
git clone https://github.com/your-repo/swanybot-complete.git
cd swanybot-complete
```

### 2. Configure Environment

```bash
# Create production environment file
cat > .env << 'EOF'
# Production Configuration

# Required
ANTHROPIC_API_KEY=your-production-key

# Optional
OPENROUTER_API_KEY=
WISPRFLOW_API_KEY=

# Database (use strong password)
DATABASE_URL=postgresql://postgres:STRONG_PASSWORD@postgres:5432/swanybot
DB_PASSWORD=STRONG_PASSWORD

# n8n (use strong credentials)
N8N_USER=admin
N8N_PASSWORD=STRONG_PASSWORD
N8N_HOST=n8n.yourdomain.com

# API URL
API_URL=https://api.yourdomain.com/graphql

# Supabase (optional)
SUPABASE_URL=
SUPABASE_KEY=
EOF

# Secure the file
chmod 600 .env
```

### 3. Deploy

```bash
# Deploy with production configuration
make deploy

# Or manually:
docker-compose -f docker-compose.prod.yml up -d --build

# Run migrations
docker-compose -f docker-compose.prod.yml exec -T backend npx prisma migrate deploy
```

### 4. Verify Deployment

```bash
# Check services
docker-compose -f docker-compose.prod.yml ps

# Check health
curl http://localhost:8000/health
curl http://localhost:4000/health

# View logs
docker-compose -f docker-compose.prod.yml logs -f
```

## SSL Setup

### Using Let's Encrypt

```bash
# Install Certbot
sudo apt install certbot

# Generate certificate
sudo certbot certonly --standalone -d yourdomain.com -d api.yourdomain.com

# Copy certificates
sudo mkdir -p ssl
sudo cp /etc/letsencrypt/live/yourdomain.com/fullchain.pem ssl/
sudo cp /etc/letsencrypt/live/yourdomain.com/privkey.pem ssl/
sudo chown -R $USER:$USER ssl/
```

### Update nginx.conf

Uncomment the HTTPS server block in `nginx.conf` and update the configuration:

```nginx
server {
    listen 443 ssl http2;
    server_name yourdomain.com;

    ssl_certificate /etc/nginx/ssl/fullchain.pem;
    ssl_certificate_key /etc/nginx/ssl/privkey.pem;

    # ... rest of configuration
}
```

### Auto-Renewal

```bash
# Add to crontab
sudo crontab -e

# Add this line:
0 0 1 * * certbot renew --quiet && docker-compose -f /path/to/swanybot-complete/docker-compose.prod.yml restart nginx
```

## Monitoring

### Health Checks

```bash
# Check all services
./scripts/health-check.sh

# Or manually:
curl -s http://localhost:8000/health | jq
curl -s http://localhost:4000/health | jq
```

### View Logs

```bash
# All services
docker-compose -f docker-compose.prod.yml logs -f

# Specific service
docker-compose -f docker-compose.prod.yml logs -f ai-engine
docker-compose -f docker-compose.prod.yml logs -f backend
docker-compose -f docker-compose.prod.yml logs -f frontend
```

### Resource Monitoring

```bash
# Container stats
docker stats

# Disk usage
docker system df
```

### Setting Up Alerts

Consider using:
- **Uptime Robot** for endpoint monitoring
- **Grafana + Prometheus** for metrics
- **Sentry** for error tracking

## Backup Procedures

### Database Backup

```bash
# Create backup
docker-compose -f docker-compose.prod.yml exec -T postgres pg_dump -U postgres swanybot > backup_$(date +%Y%m%d).sql

# Restore backup
cat backup_20240101.sql | docker-compose -f docker-compose.prod.yml exec -T postgres psql -U postgres swanybot
```

### Automated Backups

```bash
# Create backup script
cat > backup.sh << 'EOF'
#!/bin/bash
BACKUP_DIR=/path/to/backups
DATE=$(date +%Y%m%d_%H%M%S)

# Database backup
docker-compose -f docker-compose.prod.yml exec -T postgres pg_dump -U postgres swanybot > $BACKUP_DIR/db_$DATE.sql

# Compress
gzip $BACKUP_DIR/db_$DATE.sql

# Keep only last 7 days
find $BACKUP_DIR -name "db_*.sql.gz" -mtime +7 -delete
EOF

chmod +x backup.sh

# Add to crontab (daily at 2 AM)
echo "0 2 * * * /path/to/backup.sh" | crontab -
```

### Volume Backup

```bash
# Backup n8n data
docker run --rm -v swanybot-complete_n8n_data:/data -v $(pwd):/backup alpine tar cvf /backup/n8n_backup.tar /data
```

## Troubleshooting

### Common Issues

#### Services Won't Start

```bash
# Check logs
docker-compose -f docker-compose.prod.yml logs

# Check disk space
df -h

# Restart Docker
sudo systemctl restart docker
```

#### Database Connection Issues

```bash
# Check PostgreSQL
docker-compose -f docker-compose.prod.yml exec postgres psql -U postgres -c "SELECT 1"

# Reset database (CAUTION: destroys data)
docker-compose -f docker-compose.prod.yml down -v
docker-compose -f docker-compose.prod.yml up -d postgres
docker-compose -f docker-compose.prod.yml exec -T backend npx prisma migrate deploy
```

#### AI Engine Not Responding

```bash
# Check API key
docker-compose -f docker-compose.prod.yml exec ai-engine printenv ANTHROPIC_API_KEY

# Restart AI engine
docker-compose -f docker-compose.prod.yml restart ai-engine

# Check logs
docker-compose -f docker-compose.prod.yml logs ai-engine
```

#### Frontend Build Issues

```bash
# Rebuild frontend
docker-compose -f docker-compose.prod.yml build frontend --no-cache
docker-compose -f docker-compose.prod.yml up -d frontend
```

#### Memory Issues

```bash
# Check memory usage
docker stats --no-stream

# Increase swap (if needed)
sudo fallocate -l 4G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
```

### Getting Help

1. Check the logs: `make logs`
2. Review this documentation
3. Open an issue on GitHub
4. Contact support

## Scaling

### Horizontal Scaling

The production Docker Compose file includes replica settings:

```yaml
ai-engine:
  deploy:
    replicas: 3

backend:
  deploy:
    replicas: 2
```

### Load Balancing

Nginx is configured to load balance across replicas automatically.

### Database Scaling

For high-traffic deployments, consider:
- PostgreSQL read replicas
- Connection pooling (PgBouncer)
- Managed database services (AWS RDS, GCP Cloud SQL)

## Security Checklist

- [ ] Use strong passwords in `.env`
- [ ] Enable SSL/HTTPS
- [ ] Configure firewall (allow only 80, 443)
- [ ] Set up automated backups
- [ ] Enable monitoring/alerts
- [ ] Review Docker security settings
- [ ] Keep dependencies updated
- [ ] Use secrets management in production
