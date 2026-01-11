# 🔄 Rollback Procedures for Auto-Grading System

## ⚠️ CRITICAL INFORMATION

**Stable Baseline Commit:** `a6b88ec`  
**Baseline Tag:** `v1.0.0-pre-autograding`  
**Backup Branch:** `backup/stable-before-autograding`  
**Feature Branch:** `feature/auto-grading-system`  
**Filesystem Backup:** `C:\Users\h\Desktop\FY\codespace-learning-platform-backup-20260111-192047`  
**Database Backup:** `database_backup.sql` (if exists)

---

## 🛡️ Multi-Layer Rollback Strategy

### Layer 1: Git Branch Rollback (Fastest - 2 minutes)
**When to use:** Development issues, want to discard changes and restart

```powershell
# Stop all services first
docker-compose down

# Option A: Soft reset (keep changes as uncommitted)
git checkout master
git reset --soft v1.0.0-pre-autograding

# Option B: Hard reset (discard ALL changes)
git checkout master
git reset --hard v1.0.0-pre-autograding

# Option C: Switch to backup branch
git checkout backup/stable-before-autograding

# Restart services
docker-compose up -d
```

### Layer 2: Git Tag Rollback (Safe - 5 minutes)
**When to use:** Need to rollback to exact known-good state

```powershell
# View available tags
git tag -l

# Rollback to baseline tag
git checkout v1.0.0-pre-autograding

# If you want to make this the new master
git checkout master
git reset --hard v1.0.0-pre-autograding
git push --force  # Only if using remote repository
```

### Layer 3: Database Rollback (Medium - 10 minutes)
**When to use:** Database migrations failed or corrupted

```powershell
# Stop backend
docker-compose stop backend

# Rollback Prisma migrations
cd backend
npx prisma migrate reset  # Resets to initial state

# Or restore from backup
# Option A: PostgreSQL (if using Docker)
docker exec -i postgres_container psql -U username -d dbname < database_backup.sql

# Option B: Direct PostgreSQL restore
psql -U username -d dbname < database_backup.sql

# Restart
cd ..
docker-compose up -d backend
```

### Layer 4: Filesystem Restore (Nuclear - 15 minutes)
**When to use:** Complete system corruption, Git unusable

```powershell
# Stop all services
cd C:\Users\h\Desktop\FY\codespace-learning-platform
docker-compose down

# Remove corrupted directory (CAREFUL!)
cd C:\Users\h\Desktop\FY
Remove-Item -Recurse -Force codespace-learning-platform

# Restore from filesystem backup
Copy-Item -Recurse C:\Users\h\Desktop\FY\codespace-learning-platform-backup-20260111-192047 C:\Users\h\Desktop\FY\codespace-learning-platform

# Reinstall dependencies
cd C:\Users\h\Desktop\FY\codespace-learning-platform
npm install

# Restart
docker-compose up -d
```

---

## 🚨 Emergency Procedures

### Scenario 1: Auto-Grading System Breaking Production
```powershell
# Immediate action (< 1 minute)
cd C:\Users\h\Desktop\FY\codespace-learning-platform

# Set environment variable to disable auto-grading
# In backend/.env
echo "ENABLE_AUTO_GRADING=false" >> backend/.env

# Restart backend
docker-compose restart backend

# Verify manual grading still works
# Check: http://localhost:3000/api/health
```

### Scenario 2: Database Migration Failure
```powershell
# Check migration status
cd backend
npx prisma migrate status

# If migration failed mid-way
npx prisma migrate resolve --rolled-back <migration_name>

# Reset to baseline
npx prisma migrate reset

# Restore data from backup
psql -U username -d dbname < ../database_backup.sql
```

### Scenario 3: Cannot Start Application
```powershell
# Check if it's a code issue or data issue
git status
git diff

# Quick rollback to last working state
git stash  # Save current changes
git checkout v1.0.0-pre-autograding

# Reinstall dependencies
npm install

# Restart
docker-compose down
docker-compose up -d
```

---

## 📋 Pre-Implementation Checklist

Before starting auto-grading implementation:
- [x] Initial commit created
- [x] Baseline tag created (`v1.0.0-pre-autograding`)
- [x] Backup branch created (`backup/stable-before-autograding`)
- [x] Feature branch created (`feature/auto-grading-system`)
- [x] Filesystem backup created
- [ ] Database backup verified
- [ ] .env files backed up
- [ ] Dependencies documented (npm list > dependencies.txt)
- [ ] Docker images tagged (docker tag current stable-backup)

---

## 🔍 Verification After Rollback

After any rollback, verify system health:

```powershell
# 1. Check Git state
git log --oneline -5
git status

# 2. Verify dependencies
npm list --depth=0

# 3. Check database
cd backend
npx prisma db push --preview-feature

# 4. Test application
docker-compose up -d
Start-Sleep -Seconds 10

# 5. Run health checks
curl http://localhost:3000/api/health
curl http://localhost:5173/

# 6. Test basic functionality
# - Login as admin
# - Create a test course
# - Create a test assignment
# - Submit as student
# - Grade manually (should still work)
```

---

## 📊 Rollback Decision Matrix

| Situation | Recommended Layer | Time | Data Loss Risk |
|-----------|------------------|------|----------------|
| Code bug during dev | Layer 1 (Git) | 2 min | None (if committed) |
| Failed feature | Layer 2 (Tag) | 5 min | None |
| DB corruption | Layer 3 (DB) | 10 min | Since last backup |
| Complete failure | Layer 4 (Filesystem) | 15 min | Since backup |
| Production emergency | Layer 1 + Env Flag | 1 min | None |

---

## 🔐 Additional Safety Measures

### 1. Create Regular Backups During Development
```powershell
# Run this daily or before major changes
$date = Get-Date -Format "yyyyMMdd-HHmm"
git tag -a "dev-checkpoint-$date" -m "Development checkpoint"
```

### 2. Database Snapshots
```powershell
# Export current database state
cd backend
npx prisma db pull
npx prisma generate

# Dump database
pg_dump -U username dbname > "db-backup-$(Get-Date -Format 'yyyyMMdd-HHmm').sql"
```

### 3. Feature Flags for Gradual Rollback
Already implemented in plan:
- `ENABLE_AUTO_GRADING` - Global disable
- `autoGradingEnabled` per assignment - Selective disable
- Manual grading always available as fallback

---

## 📞 Contact Information

**Repository Location:** `C:\Users\h\Desktop\FY\codespace-learning-platform`  
**Git Remote:** (Add if using GitHub/GitLab)  
**Database Host:** (Check docker-compose.yml)  
**Backup Location:** `C:\Users\h\Desktop\FY\codespace-learning-platform-backup-*`

---

## ⏱️ Rollback Time Estimates

- **Emergency disable:** 1 minute (feature flag)
- **Code rollback:** 2-5 minutes (Git)
- **Database rollback:** 10-15 minutes (migrations + restore)
- **Full system restore:** 15-30 minutes (filesystem + DB)
- **Testing after rollback:** 10-15 minutes

**Total worst-case scenario:** ~45 minutes to full recovery

---

## 🎯 Success Criteria After Rollback

System is successfully rolled back when:
1. ✅ Application starts without errors
2. ✅ Users can log in
3. ✅ Courses and assignments visible
4. ✅ Manual grading works
5. ✅ No error logs in console
6. ✅ Database queries execute normally
7. ✅ All existing data intact

---

## 📝 Rollback Log Template

Keep track of rollbacks:

```
Date: YYYY-MM-DD HH:MM
Reason: [Why rollback was needed]
Layer Used: [1/2/3/4]
Success: [Yes/No]
Time Taken: [X minutes]
Data Lost: [None/Some/All since backup]
Lessons Learned: [What went wrong]
Next Steps: [How to prevent]
```

---

## 🚀 After Rollback: Safe Re-Implementation

1. Analyze what went wrong (git diff, logs)
2. Fix issues in feature branch
3. Test in development extensively
4. Create new checkpoint before retry
5. Implement with feature flags OFF
6. Test thoroughly before enabling
7. Enable for 1-2 pilot courses first
8. Monitor for 24-48 hours
9. Gradually expand if successful

---

**Last Updated:** 2026-01-11  
**Document Version:** 1.0
