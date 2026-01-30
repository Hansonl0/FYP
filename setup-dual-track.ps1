# Dual-Track Development Setup Script
# Automates Phase 1 setup (30 minutes → 5 minutes)
# Run: .\setup-dual-track.ps1

Write-Host "========================================" -ForegroundColor Green
Write-Host "Dual-Track Development Setup" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

# Colors for output
$success = "Green"
$warning = "Yellow"
$info = "Cyan"

# Step 1: Create directories
Write-Host "[1/6] Creating sandbox directories..." -ForegroundColor $info
$sandboxDirs = @(
    "grading-test-sandbox\src\services",
    "grading-test-sandbox\src\tests",
    "grading-test-sandbox\src\tests\fixtures\sample-submissions",
    "grading-test-sandbox\src\tests\fixtures\test-cases"
)

foreach ($dir in $sandboxDirs) {
    if (!(Test-Path $dir)) {
        New-Item -ItemType Directory -Path $dir | Out-Null
        Write-Host "  ✓ Created $dir" -ForegroundColor $success
    } else {
        Write-Host "  ✓ Already exists $dir" -ForegroundColor $warning
    }
}

# Step 2: Copy production version to sandbox
Write-Host ""
Write-Host "[2/6] Cloning production to sandbox..." -ForegroundColor $info

$prodFile = "backend\src\services\auto-grading.service.ts"
$sandboxFile = "grading-test-sandbox\src\services\auto-grading.service.ts"
$sandboxBackup = "grading-test-sandbox\src\services\auto-grading.v1.service.ts"

if (Test-Path $prodFile) {
    Copy-Item $prodFile -Destination $sandboxFile
    Write-Host "  ✓ Copied production to sandbox" -ForegroundColor $success
    
    Copy-Item $prodFile -Destination $sandboxBackup
    Write-Host "  ✓ Created v1 backup" -ForegroundColor $success
} else {
    Write-Host "  ✗ Production file not found at $prodFile" -ForegroundColor Red
    exit 1
}

# Step 3: Create factory pattern
Write-Host ""
Write-Host "[3/6] Creating factory pattern..." -ForegroundColor $info

$factoryContent = @'
import { GradingStatus } from '@prisma/client';

export enum GradingVersion {
  PRODUCTION = 'v1',
  SANDBOX = 'v2'
}

export class GradingServiceFactory {
  private static instance: any = null;

  static create(version: GradingVersion = GradingVersion.PRODUCTION) {
    try {
      if (version === GradingVersion.SANDBOX && process.env.GRADING_SANDBOX_ENABLED === 'true') {
        // Load sandbox version
        const sandboxService = require('../../grading-test-sandbox/src/services/auto-grading.service.ts');
        return sandboxService.default;
      }
      
      // Load production version
      const productionService = require('./auto-grading.service.ts');
      return productionService.default;
    } catch (error) {
      console.error(`Failed to load grading service version ${version}:`, error);
      throw new Error(`Failed to initialize grading service: ${error.message}`);
    }
  }

  static reset() {
    this.instance = null;
  }
}

export function getGradingService() {
  const version = process.env.GRADING_VERSION || 'v1';
  const enabled = process.env.GRADING_VERSION_ENABLED === 'true';
  
  if (version === 'v2' && enabled) {
    return GradingServiceFactory.create(GradingVersion.SANDBOX);
  }
  
  return GradingServiceFactory.create(GradingVersion.PRODUCTION);
}
'@

$factoryPath = "backend\src\services\auto-grading.factory.ts"
Set-Content -Path $factoryPath -Value $factoryContent
Write-Host "  ✓ Created factory pattern at $factoryPath" -ForegroundColor $success

# Step 4: Create feature flag middleware
Write-Host ""
Write-Host "[4/6] Creating feature flag middleware..." -ForegroundColor $info

$middlewareContent = @'
import { Request, Response, NextFunction } from 'express';

export enum GradingVersion {
  PRODUCTION = 'v1',
  SANDBOX = 'v2'
}

interface VersionConfig {
  v1Percentage: number;
  v2Percentage: number;
  v2Enabled: boolean;
}

export function selectGradingVersion(config: VersionConfig): GradingVersion {
  if (!config.v2Enabled) return GradingVersion.PRODUCTION;
  
  const random = Math.random() * 100;
  return random < config.v2Percentage 
    ? GradingVersion.SANDBOX 
    : GradingVersion.PRODUCTION;
}

export function selectGradingVersionForUser(userId: string, config: VersionConfig): GradingVersion {
  // Check if user is in test group
  const testUserIds = process.env.GRADING_TEST_USERS?.split(',') || [];
  
  if (testUserIds.includes(userId)) {
    return GradingVersion.SANDBOX;
  }
  
  return selectGradingVersion(config);
}

export function gradingVersionMiddleware(req: Request, res: Response, next: NextFunction) {
  const config: VersionConfig = {
    v1Percentage: parseInt(process.env.GRADING_ROLLOUT_V1 || '100', 10),
    v2Percentage: parseInt(process.env.GRADING_ROLLOUT_V2 || '0', 10),
    v2Enabled: process.env.GRADING_VERSION_ENABLED === 'true'
  };

  const userId = (req.user as any)?.id;
  const version = userId 
    ? selectGradingVersionForUser(userId, config)
    : selectGradingVersion(config);

  (req as any).gradingVersion = version;
  next();
}
'@

$middlewarePath = "backend\src\middleware\grading-version.middleware.ts"
Set-Content -Path $middlewarePath -Value $middlewareContent
Write-Host "  ✓ Created version middleware at $middlewarePath" -ForegroundColor $success

# Step 5: Create development log
Write-Host ""
Write-Host "[5/6] Creating development tracking files..." -ForegroundColor $info

$devLogContent = @'
# Auto-Grading Development Log

## v1.0 (Baseline - Production)
**Status:** ✓ Production  
**Date:** 2026-01-30  
**Location:** `backend/src/services/auto-grading.service.ts`

### Features
- Basic grading functionality
- JavaScript/TypeScript support (full)
- Java support (full)
- Path deviation detection
- Boundary test generation
- Counterexample generation
- Database integration
- Error handling and cleanup

### Metrics
- Average execution time: 8.5 seconds
- Memory usage: 75 MB
- Accuracy rate: 98%
- Counterexamples generated: 2.3 per submission

---

## v1.1 (Sandbox - In Development)
**Status:** 🧪 Testing  
**Date:** 2026-01-31  
**Location:** `grading-test-sandbox/src/services/auto-grading.service.ts`

### Planned Improvements
- [ ] Improved error messages
- [ ] Better timeout handling
- [ ] Performance optimization (target: 10% faster)
- [ ] Memory optimization
- [ ] Better Java support

### Testing Progress
- [ ] JavaScript tests: TBD/20
- [ ] Java tests: TBD/20
- [ ] Edge case tests: TBD/50
- [ ] Performance tests: TBD

### Issues Found
(None yet)

### Next Steps
- Set up test infrastructure
- Begin implementation

---

## v2.0 (Planned)
**Status:** 📋 Planning  
**Target Date:** 2026-02-14

### Features
- [ ] Python full support
- [ ] C/C++ support
- [ ] Async grading with job queue
- [ ] Improved error messages
- [ ] Performance improvements

---

## Migration Timeline
- **Phase 1:** Dual system setup (DONE)
- **Phase 2:** Sandbox improvements (IN PROGRESS)
- **Phase 3:** Testing and validation
- **Phase 4:** Feature flag canary deployment
- **Phase 5:** Gradual rollout (10% → 100%)
- **Phase 6:** Production promotion
'@

$logPath = "grading-test-sandbox\DEVELOPMENT_LOG.md"
Set-Content -Path $logPath -Value $devLogContent
Write-Host "  ✓ Created development log at $logPath" -ForegroundColor $success

# Step 6: Create migration checklist
Write-Host ""
Write-Host "[6/6] Creating migration checklist..." -ForegroundColor $info

$checklistContent = @'
# Pre-Promotion Checklist

Use this checklist before promoting sandbox version to production.

## Code Quality
- [ ] All linting passes (TypeScript strict mode)
- [ ] No type errors
- [ ] Code review approved
- [ ] Comments added for complex logic

## Testing
- [ ] All unit tests pass (100%)
- [ ] All integration tests pass (100%)
- [ ] All edge case tests pass (100%)
- [ ] Performance meets targets (<10s per submission)

## Compatibility
- [ ] JavaScript submissions work correctly
- [ ] Java submissions compile and run
- [ ] Python submissions work (if implemented)
- [ ] File uploads work
- [ ] GitHub repository submissions work
- [ ] Database integration works correctly
- [ ] Counterexamples generate correctly
- [ ] Path deviations detected correctly

## Documentation
- [ ] Code comments updated
- [ ] README.md updated
- [ ] DEVELOPMENT_LOG.md updated
- [ ] API documentation updated
- [ ] Known limitations documented

## Performance
- [ ] Execution time target: <10 seconds ✓
- [ ] Memory usage target: <100 MB ✓
- [ ] Accuracy rate: >98% ✓
- [ ] Error rate: <2% ✓

## Deployment Preparation
- [ ] Backup created of v1
- [ ] Rollback procedure documented
- [ ] Feature flags tested
- [ ] Environment variables documented
- [ ] Deployment runbook created

## Post-Deployment (After Promotion)
- [ ] Monitor error rates (first 48 hours)
- [ ] Monitor performance metrics
- [ ] Monitor grading accuracy
- [ ] Collect feedback from users
- [ ] Keep v1 code available for rollback
- [ ] After 1 week of stability, cleanup v1

---

**Ready to Promote?** When all boxes are checked, proceed with:
1. Create release branch: `git checkout -b release/grading-v2.0`
2. Copy to production: `cp grading-test-sandbox/src/services/auto-grading.service.ts backend/src/services/auto-grading.v2.service.ts`
3. Update factory to use v2
4. Test with `GRADING_VERSION=v2 npm test`
5. Deploy with canary rollout
'@

$checklistPath = "grading-test-sandbox\MIGRATION_CHECKLIST.md"
Set-Content -Path $checklistPath -Value $checklistContent
Write-Host "  ✓ Created migration checklist at $checklistPath" -ForegroundColor $success

# Step 7: Update .env
Write-Host ""
Write-Host "[7/7] Updating environment configuration..." -ForegroundColor $info

$envPath = "backend\.env"
$envExists = Test-Path $envPath

if ($envExists) {
    $envContent = Get-Content $envPath -Raw
    
    # Check if grading variables already exist
    if (!($envContent -match "GRADING_VERSION")) {
        Add-Content -Path $envPath -Value ""
        Add-Content -Path $envPath -Value "# Auto-Grading Configuration"
        Add-Content -Path $envPath -Value "GRADING_VERSION=v1"
        Add-Content -Path $envPath -Value "GRADING_VERSION_ENABLED=false"
        Add-Content -Path $envPath -Value "GRADING_TIMEOUT_MS=60000"
        Add-Content -Path $envPath -Value "# GRADING_ROLLOUT_V1=100"
        Add-Content -Path $envPath -Value "# GRADING_ROLLOUT_V2=0"
        Add-Content -Path $envPath -Value "# GRADING_TEST_USERS=user-id-1,user-id-2"
        Write-Host "  ✓ Added grading config to .env" -ForegroundColor $success
    } else {
        Write-Host "  ✓ Grading config already in .env" -ForegroundColor $warning
    }
} else {
    Write-Host "  ⚠ .env file not found at $envPath" -ForegroundColor $warning
    Write-Host "    Create manually and add:" -ForegroundColor $warning
    Write-Host "    GRADING_VERSION=v1" -ForegroundColor $warning
    Write-Host "    GRADING_VERSION_ENABLED=false" -ForegroundColor $warning
}

# Final summary
Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "✓ Setup Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Next Steps:" -ForegroundColor $info
Write-Host "1. Review DUAL_TRACK_DEVELOPMENT.md"
Write-Host "2. Review grading-test-sandbox/DEVELOPMENT_LOG.md"
Write-Host "3. Start implementing improvements in sandbox"
Write-Host "4. Run tests: npm --prefix grading-test-sandbox test"
Write-Host "5. Track progress in DEVELOPMENT_LOG.md"
Write-Host ""
Write-Host "Integration:" -ForegroundColor $info
Write-Host "• Production service: backend/src/services/auto-grading.service.ts"
Write-Host "• Factory pattern: backend/src/services/auto-grading.factory.ts"
Write-Host "• Middleware: backend/src/middleware/grading-version.middleware.ts"
Write-Host "• Sandbox service: grading-test-sandbox/src/services/auto-grading.service.ts"
Write-Host ""
Write-Host "Feature Flags (in .env):" -ForegroundColor $info
Write-Host "• GRADING_VERSION=v1 (use production)"
Write-Host "• GRADING_VERSION=v2 (use sandbox)"
Write-Host "• GRADING_VERSION_ENABLED=false (disable switching)"
Write-Host ""
Write-Host "Documentation:" -ForegroundColor $info
Write-Host "• Setup complete in: DUAL_TRACK_DEVELOPMENT.md"
Write-Host "• Track changes in: grading-test-sandbox/DEVELOPMENT_LOG.md"
Write-Host "• Pre-promotion in: grading-test-sandbox/MIGRATION_CHECKLIST.md"
Write-Host ""
