# Architecture Summary
## Answers to Your Key Questions

## Question 1: How does the sandbox work with database-stored submissions?

### Short Answer
✅ **Perfectly fine!** Database stores code as TEXT, sandbox writes it to disk temporarily, executes it, then deletes it.

### Detailed Flow

```
┌─────────────────────────────────────────────────────────────┐
│                    YOUR DATABASE                            │
│  AssignmentSubmission                                       │
│  ├─ Option A: repoUrl (GitHub link)                         │
│  └─ Option B: fileContent (code as text string)             │
└──────────────────┬──────────────────────────────────────────┘
                   │ Auto-Grading Service reads
                   ▼
┌──────────────────────────────────────────────────────────────┐
│            CONVERT TO FILES (Temporary)                      │
│                                                              │
│ If repoUrl:                                                  │
│  → GitHub API clones repo to /tmp/grading-{id}/             │
│                                                              │
│ If fileContent:                                              │
│  → Write string to /tmp/student-{id}/solution.js            │
└──────────────────┬───────────────────────────────────────────┘
                   │ Now we have actual files
                   ▼
┌──────────────────────────────────────────────────────────────┐
│            GRADING SANDBOX EXECUTION                         │
│  enhanced-test-runner.js                                     │
│  enhanced-java-runner.js                                     │
│  (Python runner - coming soon)                               │
│                                                              │
│  ✓ Parse code files                                          │
│  ✓ Run test cases                                            │
│  ✓ Detect bugs with path deviations                          │
│  ✓ Generate counterexamples                                  │
│  ✓ Calculate score percentage                                │
└──────────────────┬───────────────────────────────────────────┘
                   │ Results generated
                   ▼
┌──────────────────────────────────────────────────────────────┐
│         SAVE RESULTS (Back to Database)                      │
│  AssignmentSubmission                                        │
│  ├─ autoGradeScore: 85                                       │
│  ├─ autoGradeFeedback: "3/4 tests passed..."                 │
│  ├─ gradingStatus: COMPLETED                                 │
│  └─ gradedAt: 2026-01-30T07:04:59Z                           │
│                                                              │
│  GradingResult (detailed)                                    │
│  ├─ score: 85                                                │
│  ├─ feedback: "..."                                          │
│  └─ executionDetails: {                                      │
│      counterexamples: [{input, expected, actual}, ...],      │
│      pathDeviations: [{type, input}, ...]                    │
│    }                                                         │
└──────────────────┬───────────────────────────────────────────┘
                   │ Clean up temp files
                   ▼
┌──────────────────────────────────────────────────────────────┐
│           DELETE TEMPORARY FILES                             │
│  fs.rmSync('/tmp/grading-{id}', { recursive: true })         │
│  fs.rmSync('/tmp/student-{id}', { recursive: true })         │
│                                                              │
│  ✓ No disk space waste                                       │
│  ✓ No student code left on disk                              │
│  ✓ Clean slate for next submission                           │
└──────────────────────────────────────────────────────────────┘
```

### Key Insight
- **Database = Permanent storage** (results persist forever)
- **Disk = Temporary workspace** (code files deleted after grading)
- **Memory = Execution environment** (sandbox runs in RAM)

### Your Submission Types Are Supported

**Type 1: GitHub Repository**
```
Database: { repoUrl: "https://github.com/student/homework" }
↓
Auto-Grading Service:
  octokit.repos.getContent(owner, repo)
  // Clones to /tmp/grading-123/index.js
↓
Sandbox executes /tmp/grading-123/index.js
```

**Type 2: File Upload**
```
Database: { 
  fileContent: "function max(a,b) { return a > b ? a : b; }",
  fileName: "solution.js"
}
↓
Auto-Grading Service:
  fs.writeFileSync("/tmp/student-123/solution.js", fileContent)
↓
Sandbox executes /tmp/student-123/solution.js
```

Both are handled in the `getStudentCode()` method of `auto-grading.service.ts`.

---

## Question 2: Should you implement Docker for the sandbox?

### Decision Matrix

```
╔═════════════════════════════════════════════════════════════╗
║                    SHOULD I USE DOCKER?                     ║
╠═════════════════════════════════════════════════════════════╣
║                                                              ║
║  ✅ YES - Use Docker if:                                    ║
║  • Production environment (trust is paramount)              ║
║  • Untrusted student submissions (malicious code)           ║
║  • Running on Linux/Mac servers                             ║
║  • Need strict resource isolation (2+ CPU cores)            ║
║  • Expecting 1000s of submissions                           ║
║                                                              ║
║  ⚠️  MAYBE - Consider Docker if:                            ║
║  • Demo/evaluation on supervisor's machine                  ║
║  • Mixed trusted/untrusted users                            ║
║  • Want to show "production-ready" system                   ║
║                                                              ║
║  ❌ NO - Skip Docker if:                                    ║
║  • Development environment (trusted team)                   ║
║  • Windows-only (Docker Desktop overhead)                   ║
║  • <100 submissions expected                                ║
║  • Faster iteration speed is priority                       ║
║  • Already tight on system resources                        ║
║                                                              ║
╚═════════════════════════════════════════════════════════════╝
```

### Your Situation Analysis

**Current Setup:**
- ✅ Windows (PowerShell 5.1)
- ✅ Docker already installed (docker-compose for backend)
- ✅ Academic/trusted environment (students, not internet)
- ✅ Small-scale (dozens of students, not thousands)
- ⚠️ Demo/evaluation phase (not production)

### Recommendation: **Hybrid Approach**

```
RIGHT NOW (Development/Demo):
└─ Use direct execution (no Docker)
   • Faster development
   • Easier debugging
   • Works immediately
   • Cost: Slightly less isolated

LATER (If Production Needed):
└─ Migrate to Docker Backend approach
   • Your backend already in Docker
   • Good balance of security vs complexity
   • Works perfectly for academic projects

FUTURE (Enterprise Scale):
└─ Migrate to Docker per-job approach
   • Maximum isolation
   • Handle any code (including malicious)
   • Proper resource limits
   • Complex but battle-tested
```

---

## Three Docker Approaches Compared

### Approach 1: No Docker (Current Recommendation)

**Architecture:**
```
Student Code (from DB)
    ↓
Auto-Grading Service (on host)
    ↓
enhanced-test-runner.js (on host)
    ↓
Results (to DB)
```

**Pros:**
- ✅ Zero setup time
- ✅ Fast execution
- ✅ Easy debugging
- ✅ Works on Windows immediately

**Cons:**
- ❌ Student code has filesystem access
- ❌ No resource limits (infinite loops crash host)
- ❌ Not production-ready

**Deployment Time:** 5 minutes

---

### Approach 2: Docker Backend Only (Recommended for Demo)

**Architecture:**
```
Student Code (in DB)
    ↓
Auto-Grading Service (in backend container)
    ↓
enhanced-test-runner.js (in backend container)
    ↓
Results (to DB)
```

**Status:** ✅ **You already have this setup!**

Your `docker-compose.yml` runs the entire backend in a container:
```yaml
services:
  backend:
    build: ./backend
    ports:
      - "3000:3000"
    # ← Auto-grading runs inside here
```

**Pros:**
- ✅ Already configured (docker-compose.yml)
- ✅ Good isolation (container-level)
- ✅ Reproducible across machines
- ✅ Demo-friendly

**Cons:**
- ⚠️ Backend container could be compromised
- ⚠️ No per-job resource limits
- ⚠️ Still requires Docker Desktop on Windows

**Deployment Time:** 0 minutes (you're done!)

---

### Approach 3: Docker per Grading Job (Production Grade)

**Architecture:**
```
Student Code (in DB)
    ↓
Auto-Grading Service (on host/backend)
    ↓
Docker: Spawn container → enhanced-test-runner.js → Destroy container
    ↓
Results (to DB)
```

**Pros:**
- ✅ Maximum isolation (separate container per job)
- ✅ Resource limits per job (memory, CPU, time)
- ✅ Can handle malicious code safely
- ✅ Production-ready

**Cons:**
- ❌ Complex setup (Docker socket, permissions)
- ❌ Slower execution (container startup overhead)
- ❌ Requires configuration changes
- ❌ Not needed for academic use

**Deployment Time:** 1-2 hours

**When to use:** Enterprise, online coding platforms, untrusted users

---

## Implementation Recommendation

### For Your Demo/Evaluation

**Step 1: Test without Docker (Now - 5 mins)**
```bash
# Just integrate auto-grading.service.ts
# Run directly on host
# Fastest way to demo the system
```

**Step 2: If needed - Use existing Docker (Later - 0 mins)**
```bash
# Your backend is already in docker-compose
# Auto-grading runs inside backend container
# Already isolated at container level
```

**Step 3: If production - Add per-job Docker (Future - if needed)**
```bash
# Implement DOCKER_SANDBOX_GUIDE.md approach
# Only if you need enterprise-grade security
```

---

## Quick Start Checklist

### Minimum (Works Now)
- [ ] Copy `auto-grading.service.ts` to backend/src/services/
- [ ] Add to your assignment submit endpoint
- [ ] Copy grading-test-sandbox/ to backend/
- [ ] Run: `npm run test`

### Better (Demo Ready)
- [ ] Add grading API routes
- [ ] Add database fields (autoGradeScore, gradingStatus, etc.)
- [ ] Create React component to display results
- [ ] Test with file upload submission

### Best (Production Ready)
- [ ] Implement Docker per-job (DOCKER_SANDBOX_GUIDE.md)
- [ ] Add rate limiting
- [ ] Add execution timeout
- [ ] Monitor resource usage
- [ ] Add audit logging

---

## Cost-Benefit Analysis

| Factor | No Docker | Docker Backend | Docker Per-Job |
|--------|-----------|---|---|
| Implementation time | 5 min | 0 min | 2 hours |
| Execution speed | Fast | Fast | Slow (30% overhead) |
| Security | Low | Medium | High |
| Resource isolation | None | Container | Per-job |
| Production-ready | ❌ No | ⚠️ Medium | ✅ Yes |
| Recommended for your demo | ✅ Best | ✅ Good | ❌ Overkill |

---

## Files Created

I've created 4 new guides in `grading-test-sandbox/`:

1. **SUBMISSION_HANDLING.md** - How database submissions become sandbox input
2. **DOCKER_SANDBOX_GUIDE.md** - Complete Docker setup options
3. **auto-grading.service.ts** - Ready-to-use backend service (handles both DB and Docker)
4. **ARCHITECTURE_SUMMARY.md** - This file (decision framework)

---

## TL;DR

### ✅ Sandbox + Database Storage
Works perfectly! Database stores code as text, service writes to disk temporarily, sandbox executes, results saved to database, temp files deleted.

### ✅ Should You Use Docker?
**For demo/dev:** No, use direct execution.  
**For demo/production:** Use your existing Docker backend.  
**For enterprise:** Add Docker per-job later if needed.

### ✅ Next Steps
1. Use `auto-grading.service.ts` (handles both repoUrl and fileContent)
2. Keep Docker as-is for now
3. When needed later, upgrade to per-job Docker (see DOCKER_SANDBOX_GUIDE.md)

**You're good to go!** 🚀
