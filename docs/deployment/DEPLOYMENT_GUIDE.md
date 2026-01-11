# Deployment Guide - Showcase Options

## Quick Overview

This guide provides multiple ways to deploy and showcase your Codespace Learning Platform to supervisors or stakeholders.

---

## Option 1: Docker Compose (⭐ Recommended)

**Best for:** Quick demos, consistent environments, minimal setup

### Prerequisites
- Docker Desktop installed
- GitHub OAuth credentials

### Setup Steps

1. **Create `.env` file in project root:**
```env
# GitHub OAuth (get from https://github.com/settings/developers)
GITHUB_CLIENT_ID=your_client_id
GITHUB_CLIENT_SECRET=your_client_secret
GITHUB_CALLBACK_URL=http://localhost:5000/api/auth/github/callback
GITHUB_TOKEN=your_github_pat

# Backend
JWT_SECRET=your-super-secret-jwt-key-change-in-production
FRONTEND_URL=http://localhost:3000

# Frontend
VITE_API_URL=http://localhost:5000/api
```

2. **Single command to start everything:**
```bash
docker-compose up --build
```

3. **Access the application:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000/api

### To Share With Supervisor

**Package for distribution:**
```bash
# Export Docker images
docker save codespace-learning-platform-frontend > frontend.tar
docker save codespace-learning-platform-backend > backend.tar
docker save postgres:15-alpine > postgres.tar

# Zip everything
zip -r platform-demo.zip frontend.tar backend.tar postgres.tar docker-compose.yml .env.example
```

**On supervisor's machine:**
```bash
# Load images
docker load < frontend.tar
docker load < backend.tar
docker load < postgres.tar

# Start
docker-compose up
```

---

## Option 2: Cloud Deployment (Professional)

### 2A. Render.com (Free Tier)

**Backend:**
1. Push code to GitHub
2. Go to https://render.com
3. Create Web Service → Connect GitHub repo
4. Select `backend` directory
5. Build: `npm install && npx prisma generate && npm run build`
6. Start: `npm start`
7. Add environment variables

**Frontend:**
1. Create Static Site
2. Select `frontend` directory
3. Build: `npm install && npm run build`
4. Publish: `dist`

**Database:**
- Create PostgreSQL database on Render
- Copy DATABASE_URL to backend env

### 2B. Vercel + Railway

**Frontend (Vercel):**
```bash
npm i -g vercel
cd frontend
vercel
```

**Backend + DB (Railway):**
1. Go to https://railway.app
2. New Project → Deploy from GitHub
3. Add PostgreSQL service
4. Connect backend to database

### 2C. AWS/Azure (Enterprise)

Use Elastic Beanstalk (AWS) or App Service (Azure) with PostgreSQL RDS/Azure Database.

---

## Option 3: Pre-built Package (Windows)

### Create Standalone Installer

1. **Create setup script:**

```powershell
# setup.ps1
Write-Host "Setting up Codespace Learning Platform..." -ForegroundColor Green

# Check Node.js
if (!(Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "Please install Node.js from https://nodejs.org" -ForegroundColor Red
    exit
}

# Check PostgreSQL
if (!(Get-Command psql -ErrorAction SilentlyContinue)) {
    Write-Host "Installing PostgreSQL..." -ForegroundColor Yellow
    # Download and install PostgreSQL silently
}

# Backend setup
cd backend
npm install
npx prisma generate
npx prisma migrate deploy
npm run build

# Frontend setup
cd ../frontend
npm install
npm run build

Write-Host "Setup complete! Run 'npm run start-all' to launch." -ForegroundColor Green
```

2. **Create launcher script:**

```powershell
# start.ps1
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend; npm start"
Start-Sleep 5
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd frontend; npm run dev"
Start-Process "http://localhost:3000"
```

3. **Package everything:**
```bash
# Install all dependencies locally
cd backend && npm ci
cd ../frontend && npm ci

# Zip entire project including node_modules
zip -r platform-with-deps.zip . -x "*.git*" "*/dist/*" "*/build/*"
```

---

## Option 4: Live Demo Video/Recording

**Best for:** Remote presentations, async reviews

### Tools:
- **Loom** (free, web-based)
- **OBS Studio** (free, professional)
- **ShareX** (Windows, free)

### Demo Script:
1. User registration via GitHub
2. Admin assigns INSTRUCTOR role
3. Instructor creates course
4. Instructor creates modules & assignments
5. Instructor enrolls students
6. Student views assignments
7. Student submits work
8. Instructor grades submission

---

## Option 5: GitHub + Quick Start

**Best for:** Technical supervisors who can run code

### Create comprehensive README:

```bash
# Clone repo
git clone https://github.com/yourusername/codespace-learning-platform
cd codespace-learning-platform

# Quick start
npm run setup    # Installs all deps
npm run dev      # Starts everything

# Or manual:
cd backend && npm install && npx prisma migrate dev
cd ../frontend && npm install && npm run dev
```

### Add to package.json (root):
```json
{
  "scripts": {
    "setup": "cd backend && npm install && cd ../frontend && npm install",
    "dev": "concurrently \"cd backend && npm run dev\" \"cd frontend && npm run dev\"",
    "build": "cd backend && npm run build && cd ../frontend && npm run build"
  },
  "devDependencies": {
    "concurrently": "^8.0.0"
  }
}
```

---

## Option 6: Ngrok Tunnel (Instant Remote Access)

**Share your local dev environment instantly:**

```bash
# Install ngrok
npm install -g ngrok

# Start your app locally
npm run dev

# Create tunnel
ngrok http 3000

# Share the ngrok URL with supervisor
```

**Pros:** Zero deployment, instant sharing  
**Cons:** Temporary, requires your machine running

---

## Recommended Approach for Supervisor Demo

### 🎯 Best Strategy: Hybrid Approach

1. **Prepare Docker deployment** (main demo)
2. **Record a walkthrough video** (backup/async)
3. **Deploy to Render/Vercel** (live accessible URL)
4. **Create USB with standalone package** (offline backup)

### Demo Day Checklist

- [ ] Test complete user flow end-to-end
- [ ] Seed database with sample data
- [ ] Prepare 2-3 demo user accounts (student, instructor, admin)
- [ ] Document any known limitations
- [ ] Have backup plan (video/screenshots)
- [ ] Print feature list and architecture diagram
- [ ] Prepare troubleshooting guide

---

## Sample Data Script

```typescript path=null start=null
// backend/prisma/demo-seed.ts
import { PrismaClient, UserRole } from '@prisma/client';
const prisma = new PrismaClient();

async function demoSeed() {
  // Create demo instructor
  const instructor = await prisma.user.create({
    data: {
      githubId: 'demo-instructor',
      email: 'instructor@demo.com',
      username: 'instructor',
      name: 'Demo Instructor',
      role: UserRole.INSTRUCTOR,
    }
  });

  // Create demo course
  const course = await prisma.course.create({
    data: {
      title: 'Introduction to Web Development',
      description: 'Learn the fundamentals of web development',
      instructorId: instructor.id,
      published: true,
      modules: {
        create: [
          {
            title: 'HTML Basics',
            description: 'Learn HTML fundamentals',
            order: 1,
            assignments: {
              create: {
                title: 'Build a Personal Portfolio',
                description: 'Create a simple HTML portfolio page',
                skeletonCode: '<!DOCTYPE html>\n<html>\n<!-- TODO: Complete -->\n</html>',
                fileName: 'index.html',
                language: 'html',
              }
            }
          }
        ]
      }
    }
  });

  console.log('Demo data created!');
}

demoSeed();
```

---

## Troubleshooting Common Issues

### Port Already in Use
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Or use different ports
PORT=3001 npm run dev
```

### Database Connection Failed
```bash
# Check PostgreSQL running
docker ps  # if using Docker
# or
pg_isadmin  # if local install

# Reset database
npx prisma migrate reset
```

### Build Failures
```bash
# Clear caches
rm -rf node_modules package-lock.json
npm install

# Regenerate Prisma
npx prisma generate
```

---

## Cost Comparison

| Option | Cost | Setup Time | Reliability |
|--------|------|------------|-------------|
| Docker Local | Free | 5 min | High |
| Render Free | Free | 15 min | Medium |
| Vercel + Railway | Free | 20 min | High |
| AWS/Azure | $10-50/mo | 1 hour | Very High |
| Ngrok | Free | 2 min | Low |

---

## Final Recommendation

**For Supervisor Demo:**
1. Use **Docker Compose** for in-person demo
2. Deploy to **Render.com** for remote access
3. Create **5-minute walkthrough video** as backup

**Command for supervisor:**
```bash
git clone <your-repo>
cd codespace-learning-platform
docker-compose up
# Open http://localhost:3000
```

That's it! ✅
