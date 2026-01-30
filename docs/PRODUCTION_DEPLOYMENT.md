# Production Deployment Architecture

**Document**: Production Deployment Guide  
**Project**: Codespace Learning Management System  
**Version**: 1.0  
**Last Updated**: January 27, 2026

---

## Table of Contents

1. [Overview](#overview)
2. [Deployment Architecture Options](#deployment-architecture-options)
3. [Recommended Solution: Cloud-Based Deployment](#recommended-solution-cloud-based-deployment)
4. [Infrastructure Requirements](#infrastructure-requirements)
5. [Deployment Strategies](#deployment-strategies)
6. [Configuration Management](#configuration-management)
7. [Monitoring & Maintenance](#monitoring--maintenance)
8. [Cost Analysis](#cost-analysis)
9. [Migration Path](#migration-path)

---

## Overview

### Current System (Development)
- **Environment**: Local Windows PC
- **Backend**: Node.js (port 3000)
- **Frontend**: Vite dev server (port 5173)
- **Database**: Local PostgreSQL
- **Proxy**: Custom Node.js reverse proxy (port 8080)
- **Access**: ngrok tunnel for remote access
- **Limitations**:
  - Single point of failure (PC must be always on)
  - No load balancing or scalability
  - Manual restarts required
  - No automated backups
  - Limited monitoring
  - Security concerns with ngrok

### Proposed System (Production)
- **Environment**: Cloud-hosted infrastructure
- **Backend**: PM2 cluster with auto-restart
- **Frontend**: Static CDN deployment
- **Database**: Managed PostgreSQL with replication
- **Load Balancer**: nginx or cloud load balancer
- **Access**: Custom domain with SSL/TLS
- **Benefits**:
  - 99.9% uptime SLA
  - Auto-scaling based on demand
  - Automated backups and disaster recovery
  - Professional monitoring and alerting
  - Enhanced security with firewalls and DDoS protection

---

## Deployment Architecture Options

### Option 1: Cloud Platform (Recommended)
**Best for**: Production-ready, scalable system

#### A. **AWS (Amazon Web Services)**

```
┌─────────────────────────────────────────────────────────────────┐
│                        Route 53 (DNS)                            │
│                  codespace-lms.yourdomain.com                    │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│              CloudFront (CDN) + SSL Certificate                  │
│                     (Static Assets Caching)                      │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│          Application Load Balancer (ALB)                         │
│                  (SSL Termination)                               │
└─────────────────────────────────────────────────────────────────┘
                              ↓
        ┌─────────────────────┴─────────────────────┐
        │                                           │
        ▼                                           ▼
┌──────────────────┐                    ┌──────────────────────┐
│  S3 Bucket       │                    │  ECS Fargate         │
│  (Frontend)      │                    │  (Backend API)       │
│  - React Build   │                    │  - Node.js Cluster   │
│  - Static Assets │                    │  - Auto-scaling      │
│  - Versioned     │                    │  - Health checks     │
└──────────────────┘                    └──────────────────────┘
                                                   ↓
                                        ┌──────────────────────┐
                                        │  RDS PostgreSQL      │
                                        │  - Multi-AZ          │
                                        │  - Auto backup       │
                                        │  - Read replicas     │
                                        └──────────────────────┘
                                                   ↓
                                        ┌──────────────────────┐
                                        │  ElastiCache Redis   │
                                        │  (Session/Cache)     │
                                        └──────────────────────┘
```

**Components**:
- **Frontend**: S3 + CloudFront (CDN)
- **Backend**: ECS Fargate (containerized Node.js)
- **Database**: RDS PostgreSQL (managed)
- **Cache**: ElastiCache Redis
- **Load Balancer**: Application Load Balancer (ALB)
- **DNS**: Route 53
- **Storage**: S3 for file uploads
- **Monitoring**: CloudWatch
- **CI/CD**: CodePipeline or GitHub Actions

**Estimated Monthly Cost**: $150-300 (small scale)

---

#### B. **Google Cloud Platform (GCP)**

```
┌─────────────────────────────────────────────────────────────────┐
│                    Cloud DNS + Cloud CDN                         │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│              Cloud Load Balancer (HTTPS)                         │
└─────────────────────────────────────────────────────────────────┘
                              ↓
        ┌─────────────────────┴─────────────────────┐
        │                                           │
        ▼                                           ▼
┌──────────────────┐                    ┌──────────────────────┐
│  Cloud Storage   │                    │  Cloud Run           │
│  (Frontend)      │                    │  (Backend API)       │
│  - React Build   │                    │  - Container         │
│  - CDN enabled   │                    │  - Auto-scaling      │
└──────────────────┘                    └──────────────────────┘
                                                   ↓
                                        ┌──────────────────────┐
                                        │  Cloud SQL           │
                                        │  (PostgreSQL)        │
                                        │  - HA configuration  │
                                        │  - Auto backup       │
                                        └──────────────────────┘
                                                   ↓
                                        ┌──────────────────────┐
                                        │  Memorystore Redis   │
                                        └──────────────────────┘
```

**Estimated Monthly Cost**: $120-250 (small scale)

---

#### C. **Microsoft Azure**

```
┌─────────────────────────────────────────────────────────────────┐
│              Azure Front Door + CDN Profile                      │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│              Application Gateway (WAF)                           │
└─────────────────────────────────────────────────────────────────┘
                              ↓
        ┌─────────────────────┴─────────────────────┐
        │                                           │
        ▼                                           ▼
┌──────────────────┐                    ┌──────────────────────┐
│  Blob Storage    │                    │  App Service         │
│  (Static Web)    │                    │  (Node.js)           │
│  - React Build   │                    │  - Auto-scale        │
│  - CDN enabled   │                    │  - Deployment slots  │
└──────────────────┘                    └──────────────────────┘
                                                   ↓
                                        ┌──────────────────────┐
                                        │  Azure Database      │
                                        │  for PostgreSQL      │
                                        │  - Flexible Server   │
                                        │  - Geo-replication   │
                                        └──────────────────────┘
                                                   ↓
                                        ┌──────────────────────┐
                                        │  Azure Cache         │
                                        │  for Redis           │
                                        └──────────────────────┘
```

**Estimated Monthly Cost**: $130-280 (small scale)

---

### Option 2: Platform as a Service (PaaS) - Easiest Setup

#### **Recommended: Railway.app, Render, or Fly.io**

```
┌─────────────────────────────────────────────────────────────────┐
│                     Custom Domain + SSL                          │
│                  (Automatic Certificate)                         │
└─────────────────────────────────────────────────────────────────┘
                              ↓
        ┌─────────────────────┴─────────────────────┐
        │                                           │
        ▼                                           ▼
┌──────────────────┐                    ┌──────────────────────┐
│  Static Site     │                    │  Web Service         │
│  (Frontend)      │                    │  (Backend API)       │
│  - Auto-deploy   │                    │  - Auto-deploy       │
│  - Global CDN    │                    │  - Health checks     │
│  - Git connected │                    │  - Git connected     │
└──────────────────┘                    └──────────────────────┘
                                                   ↓
                                        ┌──────────────────────┐
                                        │  PostgreSQL          │
                                        │  (Managed)           │
                                        │  - Daily backup      │
                                        │  - Connection pool   │
                                        └──────────────────────┘
```

**Platforms Comparison**:

| Feature | Railway | Render | Fly.io | Heroku |
|---------|---------|--------|--------|--------|
| Free Tier | $5 credit/month | Yes | Limited | No (paid only) |
| PostgreSQL | ✅ Included | ✅ Included | ✅ Available | ✅ Add-on |
| Auto SSL | ✅ | ✅ | ✅ | ✅ |
| Git Deploy | ✅ | ✅ | ✅ | ✅ |
| Custom Domain | ✅ | ✅ | ✅ | ✅ |
| Pricing (Basic) | ~$10-20/mo | ~$7-15/mo | ~$5-15/mo | ~$25-50/mo |

**Estimated Monthly Cost**: $15-30 (small scale)

---

### Option 3: Virtual Private Server (VPS)

#### **Providers: DigitalOcean, Linode, Vultr**

```
┌─────────────────────────────────────────────────────────────────┐
│                    Cloudflare (CDN + DDoS)                       │
│                          (Optional)                              │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                        VPS Instance                              │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  nginx (Reverse Proxy + SSL)                              │  │
│  │  - Frontend (static files)                                │  │
│  │  - Backend API (/api → :3000)                             │  │
│  └───────────────────────────────────────────────────────────┘  │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  PM2 (Process Manager)                                    │  │
│  │  - Node.js backend (cluster mode)                         │  │
│  │  - Auto-restart on crash                                  │  │
│  │  - Load balancing                                         │  │
│  └───────────────────────────────────────────────────────────┘  │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  PostgreSQL (Database)                                    │  │
│  │  - Local or managed DB add-on                             │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

**Specifications**:
- **CPU**: 2-4 cores
- **RAM**: 4-8 GB
- **Storage**: 80-160 GB SSD
- **Bandwidth**: 4-6 TB/month

**Estimated Monthly Cost**: $12-40

---

## Recommended Solution: Cloud-Based Deployment

### Best Choice: **Railway.app or Render.com** (PaaS)

**Why?**
1. ✅ **Simplest Setup** - Deploy in minutes, not hours
2. ✅ **Automatic Scaling** - Handles traffic spikes
3. ✅ **Free SSL** - HTTPS out of the box
4. ✅ **Git Integration** - Auto-deploy on push
5. ✅ **Managed Database** - Automated backups
6. ✅ **Built-in Monitoring** - Logs and metrics included
7. ✅ **Cost Effective** - $15-30/month for small scale
8. ✅ **Zero Downtime Deploys** - Rolling updates

---

## Infrastructure Requirements

### Minimum Production Specifications

| Component | Specification | Rationale |
|-----------|--------------|-----------|
| **Backend CPU** | 2 vCPU | Handle concurrent requests |
| **Backend RAM** | 2-4 GB | Node.js + in-memory caching |
| **Database** | Managed PostgreSQL | High availability + backups |
| **Storage** | 20 GB SSD | Database + logs |
| **Bandwidth** | 1 TB/month | Typical LMS traffic |
| **Uptime SLA** | 99.9% | ~8 hours downtime/year |

### Recommended Production Specifications

| Component | Specification | Rationale |
|-----------|--------------|-----------|
| **Backend CPU** | 4 vCPU | Better performance |
| **Backend RAM** | 4-8 GB | Support 100+ concurrent users |
| **Database** | 2 vCPU, 4 GB RAM | Fast query execution |
| **Storage** | 50 GB SSD | Growth headroom |
| **Bandwidth** | 3 TB/month | Heavy content delivery |
| **CDN** | Global | Fast asset delivery |
| **Backup** | Daily automated | Disaster recovery |

---

## Deployment Strategies

### Strategy 1: Railway.app (Recommended for Quick Start)

#### Step 1: Prepare Repository
```bash
# Add railway.toml
cat > railway.toml << EOF
[build]
builder = "nixpacks"

[deploy]
healthcheckPath = "/api/health"
restartPolicyType = "always"

[[services]]
name = "backend"
source = "backend"
buildCommand = "npm install && npm run build"
startCommand = "npm start"

[[services]]
name = "frontend"
source = "frontend"
buildCommand = "npm install && npm run build"
staticPublishPath = "dist"

[[services]]
name = "postgres"
type = "postgresql"
EOF
```

#### Step 2: Environment Variables
Set in Railway dashboard:
```bash
# Backend
DATABASE_URL=<railway-provided>
JWT_SECRET=<generate-secure-key>
GITHUB_CLIENT_ID=<your-oauth-id>
GITHUB_CLIENT_SECRET=<your-oauth-secret>
GITHUB_CALLBACK_URL=https://your-app.railway.app/api/auth/github/callback
GITHUB_TOKEN=<your-github-pat>
PORT=3000
NODE_ENV=production
FRONTEND_URL=https://your-app.railway.app
ENABLE_AUTO_GRADING=true
BACKEND_URL=https://your-app.railway.app
WEBHOOK_SECRET=<generate-secure-key>

# Frontend
VITE_API_URL=/api
VITE_GITHUB_CLIENT_ID=<your-oauth-id>
```

#### Step 3: Deploy
```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Link project
railway link

# Deploy
railway up
```

#### Step 4: Configure Domain
1. Add custom domain in Railway dashboard
2. Update GitHub OAuth callback URL
3. Update environment variables with new domain

---

### Strategy 2: VPS (DigitalOcean Droplet)

#### Complete Setup Script

```bash
#!/bin/bash
# Production VPS Setup Script

# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install PostgreSQL 14
sudo apt install -y postgresql postgresql-contrib

# Install nginx
sudo apt install -y nginx

# Install PM2 globally
sudo npm install -g pm2

# Install certbot for SSL
sudo apt install -y certbot python3-certbot-nginx

# Create app user
sudo useradd -m -s /bin/bash appuser

# Clone repository
cd /home/appuser
sudo -u appuser git clone https://github.com/your-repo/codespace-learning-platform.git
cd codespace-learning-platform

# Setup backend
cd backend
sudo -u appuser npm install
sudo -u appuser npm run build

# Setup frontend
cd ../frontend
sudo -u appuser npm install
sudo -u appuser npm run build

# Setup database
sudo -u postgres createuser appuser
sudo -u postgres createdb codespace_lms
sudo -u postgres psql -c "ALTER USER appuser WITH PASSWORD 'secure-password';"

# Configure environment variables
sudo -u appuser cat > /home/appuser/codespace-learning-platform/backend/.env << 'EOF'
DATABASE_URL=postgresql://appuser:secure-password@localhost:5432/codespace_lms
JWT_SECRET=your-secure-jwt-secret
GITHUB_CLIENT_ID=your-github-oauth-id
GITHUB_CLIENT_SECRET=your-github-oauth-secret
GITHUB_CALLBACK_URL=https://yourdomain.com/api/auth/github/callback
GITHUB_TOKEN=your-github-pat
PORT=3000
NODE_ENV=production
FRONTEND_URL=https://yourdomain.com
ENABLE_AUTO_GRADING=true
BACKEND_URL=https://yourdomain.com
WEBHOOK_SECRET=your-webhook-secret
EOF

# Run database migrations
cd /home/appuser/codespace-learning-platform/backend
sudo -u appuser npx prisma migrate deploy

# Configure PM2
sudo -u appuser pm2 start dist/index.js --name codespace-backend -i max
sudo -u appuser pm2 startup
sudo -u appuser pm2 save

# Configure nginx
sudo cat > /etc/nginx/sites-available/codespace << 'EOF'
server {
    listen 80;
    server_name yourdomain.com;

    # Frontend static files
    location / {
        root /home/appuser/codespace-learning-platform/frontend/dist;
        try_files $uri $uri/ /index.html;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
EOF

# Enable site
sudo ln -s /etc/nginx/sites-available/codespace /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx

# Setup SSL with Let's Encrypt
sudo certbot --nginx -d yourdomain.com

# Setup automatic backups
sudo cat > /usr/local/bin/backup-db.sh << 'EOF'
#!/bin/bash
BACKUP_DIR="/home/appuser/backups"
DATE=$(date +%Y%m%d_%H%M%S)
mkdir -p $BACKUP_DIR
sudo -u postgres pg_dump codespace_lms > $BACKUP_DIR/db_backup_$DATE.sql
find $BACKUP_DIR -type f -mtime +7 -delete
EOF

sudo chmod +x /usr/local/bin/backup-db.sh

# Add to crontab (daily at 2 AM)
(sudo crontab -l 2>/dev/null; echo "0 2 * * * /usr/local/bin/backup-db.sh") | sudo crontab -

# Setup log rotation
sudo cat > /etc/logrotate.d/codespace << 'EOF'
/home/appuser/.pm2/logs/*.log {
    daily
    rotate 7
    compress
    delaycompress
    notifempty
    create 0640 appuser appuser
    sharedscripts
}
EOF

# Configure firewall
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable

echo "Setup complete! Your app should be running at https://yourdomain.com"
```

---

## Configuration Management

### Production Environment Variables

#### Backend (.env)
```bash
# Database (use managed DB URL in production)
DATABASE_URL=postgresql://user:pass@db-host:5432/codespace_lms

# Authentication
JWT_SECRET=<use-strong-random-string>
GITHUB_CLIENT_ID=<production-oauth-app-id>
GITHUB_CLIENT_SECRET=<production-oauth-app-secret>
GITHUB_CALLBACK_URL=https://yourdomain.com/api/auth/github/callback

# GitHub API
GITHUB_TOKEN=<github-personal-access-token>

# Server
PORT=3000
NODE_ENV=production
FRONTEND_URL=https://yourdomain.com

# Auto-Grading
ENABLE_AUTO_GRADING=true
BACKEND_URL=https://yourdomain.com
WEBHOOK_SECRET=<use-strong-random-string>

# Optional: Redis for caching
REDIS_URL=redis://localhost:6379

# Optional: S3 for file uploads
AWS_ACCESS_KEY_ID=<your-key>
AWS_SECRET_ACCESS_KEY=<your-secret>
AWS_REGION=us-east-1
AWS_S3_BUCKET=codespace-uploads
```

#### Frontend (.env)
```bash
VITE_API_URL=/api
VITE_GITHUB_CLIENT_ID=<production-oauth-app-id>
```

### Secrets Management

**Option 1: Environment Variables (Basic)**
- Store in platform dashboard (Railway, Render)
- Use `.env` file on VPS (never commit to git)

**Option 2: Secrets Manager (Advanced)**
- AWS Secrets Manager
- Google Secret Manager
- Azure Key Vault
- HashiCorp Vault

---

## Monitoring & Maintenance

### Health Checks

#### Backend Health Endpoint
```typescript
// backend/src/routes/health.routes.ts
import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

router.get('/health', async (req, res) => {
  try {
    // Check database connection
    await prisma.$queryRaw`SELECT 1`;
    
    res.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      database: 'connected',
      environment: process.env.NODE_ENV
    });
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      database: 'disconnected',
      error: error.message
    });
  }
});

export default router;
```

### Monitoring Tools

#### 1. Application Performance Monitoring (APM)
- **New Relic** (free tier available)
- **Datadog** (14-day trial)
- **Sentry** (error tracking - free tier)

#### 2. Uptime Monitoring
- **UptimeRobot** (free, checks every 5 minutes)
- **Pingdom** (paid)
- **StatusCake** (free tier)

#### 3. Log Aggregation
- **Logtail** (free tier)
- **Papertrail** (free 100MB/month)
- **CloudWatch Logs** (AWS)

### Alerting Setup

```yaml
# Example: UptimeRobot configuration
monitors:
  - name: "Backend API Health"
    url: "https://yourdomain.com/api/health"
    type: "HTTP(s)"
    interval: 5  # minutes
    alert_contacts:
      - email: admin@yourdomain.com
      - sms: +1234567890

  - name: "Frontend Availability"
    url: "https://yourdomain.com"
    type: "HTTP(s)"
    interval: 5
```

### Backup Strategy

#### Database Backups
```bash
# Automated daily backup script
#!/bin/bash
# /usr/local/bin/pg-backup.sh

BACKUP_DIR="/backups/postgresql"
DATE=$(date +%Y%m%d_%H%M%S)
RETENTION_DAYS=7

mkdir -p $BACKUP_DIR

# Backup database
pg_dump $DATABASE_URL > $BACKUP_DIR/backup_$DATE.sql

# Compress
gzip $BACKUP_DIR/backup_$DATE.sql

# Upload to S3 (optional)
aws s3 cp $BACKUP_DIR/backup_$DATE.sql.gz s3://your-backup-bucket/

# Delete old backups
find $BACKUP_DIR -type f -mtime +$RETENTION_DAYS -delete

echo "Backup completed: backup_$DATE.sql.gz"
```

Add to crontab:
```bash
0 2 * * * /usr/local/bin/pg-backup.sh >> /var/log/pg-backup.log 2>&1
```

---

## Cost Analysis

### Monthly Cost Comparison (Small Scale - 100 users)

| Solution | Cost | Pros | Cons |
|----------|------|------|------|
| **Railway.app** | $15-25 | Easy setup, auto-scaling | Limited control |
| **Render.com** | $10-20 | Free tier, simple | Slower cold starts |
| **DigitalOcean VPS** | $12-24 | Full control, predictable | Manual management |
| **AWS (ECS + RDS)** | $80-150 | Enterprise-grade | Complex, expensive |
| **Heroku** | $50-100 | Very easy | Most expensive |

### Scaling Costs (Projected)

| User Count | Railway/Render | VPS | AWS |
|------------|----------------|-----|-----|
| 0-100 | $15-25 | $12-24 | $80-150 |
| 100-500 | $40-60 | $48-72 | $150-300 |
| 500-1000 | $80-120 | $96-144 | $300-600 |
| 1000-5000 | $200-350 | $240-500 | $600-1200 |

---

## Migration Path

### Phase 1: Preparation (Week 1)
1. ✅ Create production GitHub OAuth app
2. ✅ Choose hosting provider (Railway recommended)
3. ✅ Set up custom domain
4. ✅ Prepare environment variables
5. ✅ Test build process locally

### Phase 2: Initial Deployment (Week 2)
1. ✅ Deploy backend to production
2. ✅ Deploy managed PostgreSQL
3. ✅ Run database migrations
4. ✅ Deploy frontend to CDN
5. ✅ Configure SSL/TLS
6. ✅ Test all endpoints

### Phase 3: Migration (Week 3)
1. ✅ Export local database
2. ✅ Import to production database
3. ✅ Update DNS records
4. ✅ Test authentication flow
5. ✅ Verify auto-grading works

### Phase 4: Monitoring Setup (Week 4)
1. ✅ Configure uptime monitoring
2. ✅ Set up error tracking
3. ✅ Enable log aggregation
4. ✅ Configure backup automation
5. ✅ Set up alerting

### Phase 5: Optimization (Ongoing)
1. ✅ Monitor performance metrics
2. ✅ Optimize database queries
3. ✅ Enable CDN caching
4. ✅ Set up auto-scaling policies
5. ✅ Review and reduce costs

---

## Deployment Checklist

### Pre-Deployment
- [ ] All tests passing locally
- [ ] Database migrations tested
- [ ] Environment variables documented
- [ ] SSL certificate ready
- [ ] Custom domain configured
- [ ] GitHub OAuth app created (production)
- [ ] Backup strategy planned

### Deployment
- [ ] Backend deployed and running
- [ ] Database provisioned and migrated
- [ ] Frontend built and deployed
- [ ] Load balancer/reverse proxy configured
- [ ] SSL/TLS enabled
- [ ] Custom domain pointing correctly
- [ ] All environment variables set

### Post-Deployment
- [ ] Health check endpoint responding
- [ ] Authentication flow working
- [ ] Auto-grading system tested
- [ ] Email notifications working (if applicable)
- [ ] Uptime monitoring active
- [ ] Error tracking configured
- [ ] Backup automation tested
- [ ] Documentation updated with production URLs

---

## Best Practices

### Security
1. **Use HTTPS everywhere** - Never serve over HTTP
2. **Rotate secrets regularly** - JWT secrets, API keys
3. **Enable rate limiting** - Prevent abuse
4. **Use WAF (Web Application Firewall)** - Cloudflare, AWS WAF
5. **Keep dependencies updated** - `npm audit` regularly
6. **Implement CORS properly** - Whitelist specific origins
7. **Use helmet.js** - Security headers for Express
8. **Enable PostgreSQL SSL** - Encrypt database connections

### Performance
1. **Use CDN for static assets** - Faster global delivery
2. **Enable gzip compression** - Reduce bandwidth
3. **Implement caching** - Redis for session/query cache
4. **Optimize database indexes** - Fast queries
5. **Use connection pooling** - Efficient DB connections
6. **Lazy load frontend routes** - Faster initial load
7. **Implement pagination** - Don't load all data at once
8. **Monitor slow queries** - Optimize bottlenecks

### Reliability
1. **Use health checks** - Auto-restart unhealthy services
2. **Implement graceful shutdown** - Don't kill in-flight requests
3. **Use process managers** - PM2 for Node.js
4. **Set up auto-scaling** - Handle traffic spikes
5. **Implement circuit breakers** - Prevent cascade failures
6. **Use database replicas** - Read scaling
7. **Test disaster recovery** - Regular restore drills
8. **Document runbooks** - Incident response procedures

---

## Conclusion

For your Codespace Learning Platform, the recommended production deployment strategy is:

### **Recommended: Railway.app (PaaS)**
- **Deployment Time**: < 1 hour
- **Monthly Cost**: $15-30
- **Maintenance**: Minimal
- **Scalability**: Automatic
- **Best For**: Quick production deployment, small to medium scale

### Alternative: **DigitalOcean VPS**
- **Deployment Time**: 4-6 hours
- **Monthly Cost**: $12-24
- **Maintenance**: Moderate
- **Scalability**: Manual
- **Best For**: Budget-conscious, full control needed

Both solutions provide:
- ✅ 99.9%+ uptime
- ✅ Automatic SSL/TLS
- ✅ Easy scaling
- ✅ Professional monitoring
- ✅ Automated backups
- ✅ Custom domain support

The migration from your local PC to production is straightforward and can be completed in 1-2 weeks following the migration path outlined above.

---

**Next Steps**:
1. Choose hosting provider (Railway recommended)
2. Set up production GitHub OAuth app
3. Configure custom domain
4. Follow deployment guide
5. Test thoroughly
6. Monitor and optimize

**Support Resources**:
- Railway Docs: https://docs.railway.app
- Render Docs: https://render.com/docs
- DigitalOcean Tutorials: https://digitalocean.com/community
