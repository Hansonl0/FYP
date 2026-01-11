# Demo Deployment Procedure

Complete step-by-step guide to demo this application on your supervisor's computer with all your current data.

## Prerequisites for Demo Machine

- Docker Desktop installed and running
- Git (optional, for cloning)
- Ports 80, 3000, and 5432 available

## Part 1: Prepare on Your Machine

### Step 1: Export Database
```powershell
# Navigate to project root
cd C:\Users\h\projects\codespace-learning-platform

# Export database to SQL file
docker exec codespace-lms-db pg_dump -U postgres codespace_lms > database_backup.sql
```

### Step 2: Package Project Files

Create a deployment package with these files:
- Entire project folder (or zip it)
- The generated `database_backup.sql`
- Any `.env` files (if not already in the project)

**Option A: Zip everything**
```powershell
# Compress the entire project (excluding node_modules)
Compress-Archive -Path C:\Users\h\projects\codespace-learning-platform\* -DestinationPath codespace-lms-demo.zip -Force
```

**Option B: Use Git**
```powershell
# Ensure all changes are committed
git add .
git commit -m "Prepare demo version"

# Push to a private repository or create a bundle
git bundle create codespace-lms-demo.bundle --all
```

### Step 3: Transfer Files

Transfer to the demo machine via:
- USB drive
- Cloud storage (Google Drive, OneDrive, etc.)
- Email (if size permits)
- Git repository

---

## Part 2: Deploy on Supervisor's Machine

### Step 1: Extract Project
```bash
# If using zip
unzip codespace-lms-demo.zip -d codespace-learning-platform
cd codespace-learning-platform

# If using git bundle
git clone codespace-lms-demo.bundle codespace-learning-platform
cd codespace-learning-platform
```

### Step 2: Set Up Environment Variables

Ensure `.env` files exist or create them:

**backend/.env**
```env
DATABASE_URL=postgresql://postgres:postgres@postgres:5432/codespace_lms
JWT_SECRET=your_jwt_secret_change_this
GITHUB_CLIENT_ID=Ov23liTonWwQj80d0sYT
GITHUB_CLIENT_SECRET=53c3139267e98334a56206860414e75c9a971f60
GITHUB_CALLBACK_URL=http://localhost:3000/api/auth/github/callback
PORT=3000
NODE_ENV=production
FRONTEND_URL=http://localhost
```

**frontend/.env**
```env
VITE_API_URL=http://localhost:3000/api
VITE_GITHUB_CLIENT_ID=Ov23liTonWwQj80d0sYT
```

### Step 3: Start Database Container
```bash
# Start only the database first
docker-compose up -d postgres

# Wait for database to be ready (about 10-15 seconds)
docker-compose logs postgres
```

### Step 4: Import Database Backup
```bash
# Windows (PowerShell)
Get-Content database_backup.sql | docker exec -i codespace-lms-db psql -U postgres codespace_lms

# Linux/Mac
cat database_backup.sql | docker exec -i codespace-lms-db psql -U postgres codespace_lms
```

### Step 5: Build and Start All Services
```bash
# Build images and start all containers
docker-compose up --build -d

# Monitor startup logs
docker-compose logs -f

# Wait until you see "Server running on port 3000" in the backend logs
```

### Step 6: Verify Deployment
```bash
# Check all containers are running
docker-compose ps

# Should show 3 containers: postgres, backend, frontend
```

### Step 7: Access Application

Open browser and navigate to:
- **Frontend**: http://localhost
- **Backend API**: http://localhost:3000/api
- **Health Check**: http://localhost:3000/health

---

## Part 3: Demo Presentation

### Login Credentials
Use GitHub OAuth to log in with the accounts that have data:
- Instructor account: `Hansonl0` (as configured in seed.ts)
- Any other accounts you've created

### Key Features to Demonstrate
1. **Course Management** - Show existing courses and modules
2. **Module Library** - Demonstrate the template system
3. **Assignment System** - Show submissions and grading
4. **Student Progress** - Display analytics and tracking
5. **GitHub Integration** - Show Codespace launch capability

---

## Part 4: Cleanup After Demo

```bash
# Stop all containers
docker-compose down

# Optional: Remove all data and volumes (complete cleanup)
docker-compose down -v

# Optional: Remove built images to save space
docker rmi codespace-learning-platform-backend
docker rmi codespace-learning-platform-frontend
```

---

## Troubleshooting

### Database Import Fails
```bash
# Drop and recreate database
docker exec -it codespace-lms-db psql -U postgres -c "DROP DATABASE codespace_lms;"
docker exec -it codespace-lms-db psql -U postgres -c "CREATE DATABASE codespace_lms;"

# Try import again
Get-Content database_backup.sql | docker exec -i codespace-lms-db psql -U postgres codespace_lms
```

### Port Already in Use
```bash
# Check what's using the port
netstat -ano | findstr :80
netstat -ano | findstr :3000

# Modify docker-compose.yml to use different ports
# Change "80:80" to "8080:80" for frontend
# Change "3000:3000" to "3001:3000" for backend
```

### Containers Won't Start
```bash
# View detailed logs
docker-compose logs backend
docker-compose logs frontend
docker-compose logs postgres

# Restart specific service
docker-compose restart backend
```

### GitHub OAuth Not Working
This is expected if the demo machine has a different IP/hostname. For a local demo:
- Either update GitHub OAuth app settings temporarily
- Or demonstrate with existing data without new logins

---

## Quick Reference Commands

```bash
# Status check
docker-compose ps

# View logs
docker-compose logs -f [service-name]

# Restart service
docker-compose restart [service-name]

# Stop everything
docker-compose down

# Start everything
docker-compose up -d

# Rebuild and restart
docker-compose up --build -d
```

---

## Notes for Supervisor

- This is a containerized application requiring no manual dependency installation
- All data is persistent and matches the development environment
- The application uses port 80 (HTTP) - ensure no conflicts
- GitHub OAuth authentication requires internet connection
- Database contains real course data, assignments, and user progress
