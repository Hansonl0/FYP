# Dual-Track Development - Quick Reference

## One-Time Setup (5 minutes)

```powershell
# From project root
.\setup-dual-track.ps1
```

This automates:
- ✅ Creates sandbox directories
- ✅ Clones production to sandbox
- ✅ Creates factory pattern
- ✅ Creates feature flag middleware
- ✅ Creates development log
- ✅ Creates migration checklist
- ✅ Updates .env

**Result:** Dual system ready for development!

---

## Daily Development Workflow

### Working in Sandbox

```bash
# 1. Open sandbox service
cd grading-test-sandbox/src/services/

# 2. Make improvements to auto-grading.service.ts
# (It's already a copy of production, so safe to modify)

# 3. Run tests
npm --prefix grading-test-sandbox test

# 4. Check performance
npm --prefix grading-test-sandbox run perf-test

# 5. Update development log
# Edit: grading-test-sandbox/DEVELOPMENT_LOG.md
# - Document what you changed
# - Note test results
# - Track metrics
```

### Tracking Progress

**Update DEVELOPMENT_LOG.md with each iteration:**

```markdown
## v1.1 (Sandbox - In Development)
**Status:** 🧪 Testing  

**Latest Update:** [Date]
- Fixed: [What you fixed]
- Improved: [What you improved]
- Performance: [Before → After]

**Test Results:**
- JavaScript: 20/20 ✓
- Java: 18/20 (Issue #1 still present)
- Edge cases: 95/100 ✓
```

---

## Testing in Production (Before Full Migration)

### Option 1: Test Users Only

```bash
# Set specific users to test v2
export GRADING_TEST_USERS=user-123,user-456

# These users will use sandbox version
# Everyone else uses production
```

### Option 2: Percentage-Based Rollout

```bash
# Start with 10% of traffic on v2
export GRADING_ROLLOUT_V1=90
export GRADING_ROLLOUT_V2=10
export GRADING_VERSION_ENABLED=true

# Monitor for 24 hours...

# Increase to 25%
export GRADING_ROLLOUT_V2=25

# Continue until 100% (only if no issues)
export GRADING_VERSION=v2
```

### Option 3: Manual Toggle

```bash
# Test sandbox version (all traffic)
export GRADING_VERSION=v2
export GRADING_VERSION_ENABLED=true

# Rollback to production (immediately)
export GRADING_VERSION=v1
```

---

## Monitoring Performance

### Key Metrics to Track

Keep in `DEVELOPMENT_LOG.md`:

```
Execution Time:    [Before] → [After] (target: <10s)
Memory Usage:      [Before] → [After] (target: <100MB)
Accuracy Rate:     [Before] → [After] (target: >98%)
Counterexamples:   [Before] → [After] (target: >2)
Error Rate:        [Before] → [After] (target: <2%)
```

### Quick Performance Check

```bash
npm --prefix grading-test-sandbox run test:performance
```

---

## When Ready to Promote (v1.1 → v2.0)

### Pre-Promotion Checklist

☑️ All tests pass (100%)  
☑️ Performance targets met  
☑️ Accuracy maintained  
☑️ No memory leaks  
☑️ Error handling complete  
☑️ Code reviewed  
☑️ Documentation updated  

See full checklist: `grading-test-sandbox/MIGRATION_CHECKLIST.md`

### Promotion Steps

```bash
# 1. Create release branch
git checkout -b release/grading-v2.0

# 2. Copy to production
cp grading-test-sandbox/src/services/auto-grading.service.ts \
   backend/src/services/auto-grading.v2.service.ts

# 3. Update factory to default to v2
# Edit: backend/src/services/auto-grading.factory.ts
# Change: GradingVersion.PRODUCTION to GradingVersion.PRODUCTION_V2

# 4. Test both versions
GRADING_VERSION=v1 npm test
GRADING_VERSION=v2 npm test

# 5. Deploy with canary (start at 10%)
export GRADING_ROLLOUT_V2=10
# Monitor for 24 hours

# 6. Increase to 100% when stable
export GRADING_VERSION=v2
export GRADING_VERSION_ENABLED=true

# 7. After 1 week, cleanup
rm backend/src/services/auto-grading.v1.service.ts
```

---

## Feature Flags

### Environment Variables

```env
# Which version to use
GRADING_VERSION=v1           # v1 (production) or v2 (sandbox)

# Enable version switching
GRADING_VERSION_ENABLED=false

# Canary rollout percentages
GRADING_ROLLOUT_V1=100
GRADING_ROLLOUT_V2=0

# Test-only users
GRADING_TEST_USERS=user-1,user-2,user-3
```

### Quick Switches

```bash
# Use production (safe)
export GRADING_VERSION=v1
export GRADING_VERSION_ENABLED=false

# Use sandbox (testing)
export GRADING_VERSION=v2
export GRADING_VERSION_ENABLED=true

# Canary: 25% sandbox, 75% production
export GRADING_ROLLOUT_V1=75
export GRADING_ROLLOUT_V2=25
export GRADING_VERSION_ENABLED=true
```

---

## Directory Structure

```
Production Track:
└─ backend/src/services/
   ├─ auto-grading.service.ts      ← Current (v1)
   ├─ auto-grading.v2.service.ts   ← After promotion
   └─ auto-grading.factory.ts      ← Selects version

Sandbox Track:
└─ grading-test-sandbox/src/services/
   ├─ auto-grading.service.ts      ← Your improvements
   ├─ auto-grading.v1.service.ts   ← Backup of baseline
   └─ auto-grading.v2.service.ts   ← Draft next version

Documentation:
├─ DEVELOPMENT_LOG.md             ← Track changes
├─ MIGRATION_CHECKLIST.md         ← Pre-promotion
└─ DUAL_TRACK_DEVELOPMENT.md      ← Full guide
```

---

## Troubleshooting

### Sandbox tests fail

```bash
# Reinstall sandbox dependencies
npm --prefix grading-test-sandbox install

# Re-copy baseline from production
cp backend/src/services/auto-grading.service.ts \
   grading-test-sandbox/src/services/auto-grading.v1.service.ts
```

### Can't switch versions

```bash
# Ensure feature flag is enabled
export GRADING_VERSION_ENABLED=true

# Check .env is loaded
cat backend/.env | grep GRADING
```

### Rollback to production

```bash
# Immediately switch to v1
export GRADING_VERSION=v1
export GRADING_ROLLOUT_V1=100
export GRADING_ROLLOUT_V2=0
```

---

## Git Workflow

### Branch Strategy

```bash
# Feature branches for sandbox improvements
git checkout -b feature/grading-improvements

# Make changes in sandbox
# git add grading-test-sandbox/...

# Test and commit
git commit -m "Improve grading: [what changed]"

# When ready to promote
git checkout -b release/grading-v2.0

# Copy to production
git add backend/src/services/auto-grading.v2.service.ts

# Merge to main with canary deployment
```

### Commit Messages

```
feat(grading): improve path deviation detection
- 10% faster execution
- 5% fewer false positives
- Better error messages

Tests:
- JavaScript: 20/20 ✓
- Java: 20/20 ✓
- Edge cases: 100/100 ✓

Performance:
- Before: 8.5s average
- After: 7.7s average
- Improvement: 9%
```

---

## Quick Commands

```bash
# Setup dual system
.\setup-dual-track.ps1

# Test sandbox version
npm --prefix grading-test-sandbox test

# Check performance
npm --prefix grading-test-sandbox run perf-test

# Use production (safe)
set GRADING_VERSION=v1

# Test with sandbox (10% canary)
set GRADING_VERSION=v2
set GRADING_ROLLOUT_V2=10

# Switch to sandbox (100%)
set GRADING_VERSION=v2
set GRADING_VERSION_ENABLED=true

# View development progress
cat grading-test-sandbox/DEVELOPMENT_LOG.md

# Check promotion readiness
cat grading-test-sandbox/MIGRATION_CHECKLIST.md
```

---

## Timeline Example

**Week 1: Setup & Baseline**
- Monday: Run setup script (5 min)
- Tue-Fri: Implement improvements in sandbox

**Week 2: Testing & Refinement**
- Mon-Wed: Test improvements, fix issues
- Thu-Fri: Performance optimization

**Week 3: Pre-Promotion**
- Mon-Tue: Final testing, complete checklist
- Wed: Code review
- Thu: Prepare canary deployment

**Week 4: Gradual Rollout**
- Mon: 10% canary (monitor 24h)
- Tue: 25% canary (monitor 24h)
- Wed: 50% canary (monitor 24h)
- Thu: 100% promotion
- Fri: Cleanup, celebrate! 🎉

---

## Need Help?

See full documentation:
- **Setup & Concepts:** `DUAL_TRACK_DEVELOPMENT.md`
- **Track Progress:** `grading-test-sandbox/DEVELOPMENT_LOG.md`
- **Pre-Promotion:** `grading-test-sandbox/MIGRATION_CHECKLIST.md`
- **General Integration:** `grading-test-sandbox/ARCHITECTURE_SUMMARY.md`
