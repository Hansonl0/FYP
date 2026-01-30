# Dual-Track Development Strategy
## Production + Sandbox with Migration Path

## Overview

Implement auto-grading in TWO places:
- **Production Track** (`backend/src/services/auto-grading.service.ts`)
- **Sandbox Track** (`grading-test-sandbox/src/services/auto-grading.service.ts`)

Develop independently, test improvements in sandbox, migrate back to production when ready.

```
┌─────────────────────────────────────────────────────────┐
│                   Current State                         │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  Production Backend                                     │
│  └─ auto-grading.service.ts (v1.0)                      │
│     └─ Stable, tested, in use                           │
│                                                         │
│  Sandbox (Experimental)                                 │
│  └─ auto-grading.service.ts (v1.1, v1.2, v2.0...)       │
│     └─ New features, improvements, fixes                │
│     └─ Safe testing ground                              │
│                                                         │
└─────────────────────────────────────────────────────────┘
           │
           │ When sandbox version is stable:
           ▼
┌─────────────────────────────────────────────────────────┐
│         Migrate & Promote to Production                │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  Production Backend                                     │
│  └─ auto-grading.service.ts (v2.0) ← Promoted!         │
│     └─ Includes sandbox improvements                    │
│                                                         │
│  Sandbox (Continue Development)                         │
│  └─ auto-grading.service.ts (v2.1, v2.2...)            │
│     └─ Next iteration of improvements                   │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

## Directory Structure

```
backend/
├── src/
│   └── services/
│       ├── auto-grading.service.ts          ← PRODUCTION
│       └── auto-grading.factory.ts          ← NEW: Toggles between versions
│
grading-test-sandbox/
├── src/
│   ├── services/
│   │   ├── auto-grading.service.ts          ← SANDBOX (experimental)
│   │   ├── auto-grading.v2.service.ts       ← Draft improvements
│   │   └── index.ts                         ← Exports
│   │
│   ├── runners/
│   │   ├── enhanced-test-runner.js
│   │   └── enhanced-java-runner.js
│   │
│   └── tests/
│       ├── integration.test.ts
│       ├── performance.test.ts
│       └── fixtures/
│           ├── sample-submissions/
│           └── test-cases/
│
├── DEVELOPMENT_LOG.md                       ← Track improvements
└── MIGRATION_CHECKLIST.md                   ← Pre-promotion tasks
```

## Implementation Plan

### Phase 1: Setup Dual System (30 minutes)

**Step 1: Create Sandbox Service Directory**
```bash
mkdir -p grading-test-sandbox/src/services
mkdir -p grading-test-sandbox/src/tests
mkdir -p grading-test-sandbox/src/tests/fixtures/{sample-submissions,test-cases}
```

**Step 2: Clone Production to Sandbox**
```bash
# Copy production version to sandbox as baseline
cp backend/src/services/auto-grading.service.ts grading-test-sandbox/src/services/auto-grading.service.ts

# Rename for version tracking
cp backend/src/services/auto-grading.service.ts grading-test-sandbox/src/services/auto-grading.v1.service.ts
```

**Step 3: Create Factory Pattern**
```typescript
// backend/src/services/auto-grading.factory.ts
export enum GradingVersion {
  PRODUCTION = 'v1',
  SANDBOX = 'v2'
}

export class GradingServiceFactory {
  static create(version: GradingVersion = GradingVersion.PRODUCTION) {
    if (version === GradingVersion.SANDBOX) {
      return require('../../grading-test-sandbox/src/services/auto-grading.service.ts').default;
    }
    return require('./auto-grading.service.ts').default;
  }
}
```

**Step 4: Create Feature Flag**
```typescript
// backend/src/middleware/grading-version.middleware.ts
export function getGradingService() {
  const version = process.env.GRADING_VERSION || 'v1';
  
  if (version === 'v2' && process.env.GRADING_VERSION_ENABLED === 'true') {
    return GradingServiceFactory.create(GradingVersion.SANDBOX);
  }
  
  return GradingServiceFactory.create(GradingVersion.PRODUCTION);
}
```

### Phase 2: Integrate Production Version (1 hour)

Implement as normal:
```typescript
// backend/src/routes/grading.routes.ts
import { getGradingService } from '../middleware/grading-version.middleware';

router.post('/submissions/:id/auto-grade', async (req, res) => {
  const gradingService = getGradingService();
  const result = await gradingService.gradeSubmission(req.params.id);
  res.json(result);
});
```

Add to `.env`:
```env
GRADING_VERSION=v1
GRADING_VERSION_ENABLED=false  # Keep false until sandbox is ready
```

### Phase 3: Develop Sandbox Version (Ongoing)

**Option A: Create new file for improvements**
```typescript
// grading-test-sandbox/src/services/auto-grading.v2.service.ts
// Copy from v1.service.ts and make improvements
```

**Option B: Modify existing (if in sandbox only)**
```typescript
// grading-test-sandbox/src/services/auto-grading.service.ts
// Directly make improvements here
```

**Testing improvements:**
```typescript
// grading-test-sandbox/src/tests/integration.test.ts
import { describe, it, expect } from '@jest/globals';
import autoGradingService from '../services/auto-grading.service';

describe('Auto-Grading Service - Sandbox', () => {
  it('should grade submission correctly', async () => {
    const result = await autoGradingService.gradeSubmission('test-id');
    expect(result.score).toBeGreaterThanOrEqual(0);
  });

  it('should detect path deviations', async () => {
    // Test new feature
  });

  it('should handle edge cases', async () => {
    // Test edge cases
  });
});
```

## Version Tracking

### Development Log

Create `grading-test-sandbox/DEVELOPMENT_LOG.md`:

```markdown
# Auto-Grading Development Log

## v1.0 (Baseline)
**Status:** Production ✓
**Date:** 2026-01-30
- Basic grading functionality
- JavaScript/TypeScript support
- Java support
- Database integration

## v1.1 (Sandbox - In Development)
**Status:** Testing 🧪
**Date:** 2026-01-31
**Features:**
- [ ] Improved error messages
- [ ] Better timeout handling
- [ ] Performance optimization (10% faster)

**Testing Results:**
- JavaScript: 20/20 tests pass ✓
- Java: 18/20 tests pass (Issue #1: ClassPath)
- Edge cases: 95% coverage

**Issues Found:**
1. ClassPath resolution for Java packages
2. Memory leak in large submissions
3. Error messages not user-friendly

**Next Steps:**
- Fix ClassPath issue
- Add memory profiling
- Improve error reporting

## v2.0 (Planned)
**Status:** Planning 📋
**Target Date:** 2026-02-07
**Features:**
- [ ] Python full support
- [ ] C/C++ support
- [ ] Docker integration
- [ ] Async grading
```

### Migration Checklist

Create `grading-test-sandbox/MIGRATION_CHECKLIST.md`:

```markdown
# Pre-Promotion Checklist

Before moving sandbox version to production, verify:

## Code Quality
- [ ] All tests pass (100% pass rate)
- [ ] Performance meets targets (<10s per submission)
- [ ] Memory usage acceptable (<100MB per job)
- [ ] No memory leaks
- [ ] Error handling complete
- [ ] Code review approved
- [ ] TypeScript compilation clean (no warnings)

## Testing
- [ ] Unit tests: 100% pass
- [ ] Integration tests: 100% pass
- [ ] Edge case tests: 100% pass
- [ ] Performance tests: Pass baseline
- [ ] Load testing: Pass (10+ concurrent jobs)
- [ ] Stress testing: Handle 1000+ submissions

## Compatibility
- [ ] JavaScript submissions work
- [ ] Java submissions work
- [ ] Python submissions work
- [ ] File uploads work
- [ ] GitHub repo submissions work
- [ ] Database saves results correctly
- [ ] Counterexamples display
- [ ] Path deviations detected

## Documentation
- [ ] Code comments updated
- [ ] README updated with new features
- [ ] API documentation updated
- [ ] Database schema (if changed) documented
- [ ] Known limitations documented

## Deployment
- [ ] Backup production version created
- [ ] Rollback plan documented
- [ ] Environment variables updated
- [ ] Feature flag test: Can toggle between v1 and v2
- [ ] Deployment tested on staging
- [ ] Zero-downtime deployment plan ready

## Post-Deployment
- [ ] Monitor error rates
- [ ] Monitor performance metrics
- [ ] Monitor grading accuracy
- [ ] Collect user feedback
- [ ] Keep rollback plan ready for 48 hours
```

## Feature Flags

### Simple Version Toggle

```typescript
// backend/.env
GRADING_VERSION=v1           # or v2
GRADING_VERSION_ENABLED=false
```

### Advanced: Gradual Rollout

```typescript
// backend/src/middleware/grading-rollout.middleware.ts

interface RolloutConfig {
  v1_percentage: number;  // 100 = all traffic to v1
  v2_percentage: number;  // 100 = all traffic to v2
  v2_enabled: boolean;
}

export function selectGradingVersion(config: RolloutConfig): GradingVersion {
  if (!config.v2_enabled) return GradingVersion.PRODUCTION;
  
  const random = Math.random() * 100;
  return random < config.v2_percentage 
    ? GradingVersion.SANDBOX 
    : GradingVersion.PRODUCTION;
}
```

**Usage:**
```env
# Canary: 10% sandbox, 90% production
GRADING_ROLLOUT_V1=90
GRADING_ROLLOUT_V2=10
GRADING_VERSION_ENABLED=true
```

### User-Based Testing

```typescript
export function selectGradingVersionForUser(userId: string): GradingVersion {
  const testUserIds = process.env.GRADING_TEST_USERS?.split(',') || [];
  
  if (testUserIds.includes(userId)) {
    return GradingVersion.SANDBOX;
  }
  
  return GradingVersion.PRODUCTION;
}
```

**Usage:**
```env
GRADING_TEST_USERS=user-123,user-456,user-789
```

## Testing Improvements

### Sandbox Test Suite

Create comprehensive tests to validate improvements:

```typescript
// grading-test-sandbox/src/tests/integration.test.ts

describe('Auto-Grading Service Improvements', () => {
  const service = require('../services/auto-grading.service').default;
  
  describe('JavaScript Grading', () => {
    it('should grade correct solution', async () => {
      const result = await service.gradeSubmission('correct-js-submission');
      expect(result.score).toBe(100);
    });
    
    it('should detect boundary bugs', async () => {
      const result = await service.gradeSubmission('boundary-bug-submission');
      expect(result.counterexamples.length).toBeGreaterThan(0);
    });
  });
  
  describe('Java Grading', () => {
    it('should handle package declarations', async () => {
      const result = await service.gradeSubmission('java-with-package');
      expect(result.passed).toBe(true);
    });
    
    it('should compile and run correctly', async () => {
      const result = await service.gradeSubmission('java-submission');
      expect(result.testResults.compilationErrors).toEqual([]);
    });
  });
  
  describe('Performance', () => {
    it('should grade within timeout', async () => {
      const start = Date.now();
      await service.gradeSubmission('large-submission');
      const duration = Date.now() - start;
      expect(duration).toBeLessThan(10000); // 10 seconds
    });
  });
  
  describe('Edge Cases', () => {
    it('should handle empty submissions', async () => {
      const result = await service.gradeSubmission('empty-submission');
      expect(result).toBeDefined();
      expect(result.feedback).toBeDefined();
    });
    
    it('should handle infinite loops', async () => {
      const result = await service.gradeSubmission('infinite-loop-submission');
      expect(result.feedback).toContain('timeout');
    });
  });
});
```

## Migration Process

### When Ready to Promote

1. **Create Release Branch**
   ```bash
   git checkout -b release/grading-v2.0
   ```

2. **Copy Sandbox Version**
   ```bash
   cp grading-test-sandbox/src/services/auto-grading.service.ts \
      backend/src/services/auto-grading.v2.service.ts
   ```

3. **Update Factory**
   ```typescript
   // Make v2 the default for GRADING_VERSION=v2
   ```

4. **Test Both Versions**
   ```bash
   # Run tests with both versions
   GRADING_VERSION=v1 npm test
   GRADING_VERSION=v2 npm test
   ```

5. **Gradual Rollout**
   ```bash
   # Day 1: 10% of traffic to v2
   GRADING_ROLLOUT_V2=10
   
   # Day 2: 25% of traffic
   GRADING_ROLLOUT_V2=25
   
   # Day 3: 50% of traffic
   GRADING_ROLLOUT_V2=50
   
   # Day 4: 100% of traffic (if no issues)
   GRADING_VERSION=v2
   ```

6. **Cleanup**
   ```bash
   # After stable for 1 week, remove v1
   rm backend/src/services/auto-grading.v1.service.ts
   ```

## Directory Structure After Setup

```
codespace-learning-platform/
│
├── backend/
│   ├── src/services/
│   │   ├── auto-grading.service.ts         ← PRODUCTION v1
│   │   ├── auto-grading.v2.service.ts      ← PRODUCTION v2 (after promotion)
│   │   └── auto-grading.factory.ts         ← NEW: Version selector
│   │
│   ├── src/middleware/
│   │   ├── grading-version.middleware.ts   ← NEW: Feature flag logic
│   │   └── grading-rollout.middleware.ts   ← NEW: Canary deployment
│   │
│   └── src/routes/
│       └── grading.routes.ts               ← Uses getGradingService()
│
├── grading-test-sandbox/
│   ├── src/
│   │   ├── services/
│   │   │   ├── auto-grading.service.ts     ← SANDBOX v1 (baseline copy)
│   │   │   ├── auto-grading.v1.service.ts  ← Backup of baseline
│   │   │   ├── auto-grading.v2.service.ts  ← Draft improvements
│   │   │   └── index.ts                    ← Exports
│   │   │
│   │   ├── runners/
│   │   │   ├── enhanced-test-runner.js
│   │   │   └── enhanced-java-runner.js
│   │   │
│   │   └── tests/
│   │       ├── integration.test.ts         ← NEW: Comprehensive tests
│   │       ├── performance.test.ts         ← NEW: Performance tests
│   │       └── fixtures/
│   │           ├── sample-submissions/     ← NEW: Test data
│   │           └── test-cases/
│   │
│   ├── DEVELOPMENT_LOG.md                  ← NEW: Track changes
│   ├── MIGRATION_CHECKLIST.md              ← NEW: Pre-promotion tasks
│   └── .env.sandbox                        ← NEW: Sandbox-specific config
│
└── DUAL_TRACK_DEVELOPMENT.md               ← This file
```

## Git Workflow

### Keeping Versions in Sync

```bash
# Create feature branch for sandbox improvements
git checkout -b feature/grading-improvements

# Make changes in sandbox
# grading-test-sandbox/src/services/auto-grading.service.ts
# grading-test-sandbox/src/tests/...

# Test thoroughly
npm --prefix grading-test-sandbox test

# When ready, create PR with:
# 1. Sandbox improvements
# 2. Test results
# 3. DEVELOPMENT_LOG.md update
# 4. Checklist progress

# After approval and testing:
# 1. Copy to backend/src/services/auto-grading.vX.service.ts
# 2. Create separate PR for production
# 3. Use feature flag to test
# 4. Gradual rollout
# 5. Promote to default
```

## Monitoring & Metrics

### Track These During Sandbox Development

```typescript
// grading-test-sandbox/src/tests/metrics.test.ts

interface GradingMetrics {
  averageExecutionTime: number;
  memoryUsage: number;
  accuracyRate: number;
  errorRate: number;
  counterexamplesGenerated: number;
  timeoutOccurrences: number;
}

const v1_metrics: GradingMetrics = {
  averageExecutionTime: 8500,    // ms
  memoryUsage: 75,               // MB
  accuracyRate: 0.98,            // 98%
  errorRate: 0.02,               // 2%
  counterexamplesGenerated: 2.3,  // avg per submission
  timeoutOccurrences: 0.5        // %
};

// After improvements:
const v2_metrics: GradingMetrics = {
  averageExecutionTime: 7200,    // -15% improvement!
  memoryUsage: 65,               // -13% improvement!
  accuracyRate: 0.99,            // +1% improvement!
  errorRate: 0.01,               // -1% improvement!
  counterexamplesGenerated: 3.1,  // +35% better!
  timeoutOccurrences: 0.2        // -60% improvement!
};

// Compare and document
console.log('Performance Improvements:');
console.log(`Execution time: ${v1_metrics.averageExecutionTime} → ${v2_metrics.averageExecutionTime}ms (-${((1 - v2_metrics.averageExecutionTime/v1_metrics.averageExecutionTime) * 100).toFixed(1)}%)`);
```

## Summary

This dual-track approach gives you:

✅ **Safe Development** - Sandbox is isolated, production is stable  
✅ **Easy Testing** - Test improvements before deployment  
✅ **Rollback Ready** - Keep v1 running if v2 has issues  
✅ **Gradual Rollout** - Canary deployment reduces risk  
✅ **Clear History** - DEVELOPMENT_LOG.md tracks improvements  
✅ **Zero Downtime** - Feature flags allow switching without restart  
✅ **Easy Promotion** - Checklist ensures readiness  

**Start with Phase 1 (30 min setup), then iterate on sandbox improvements!**
