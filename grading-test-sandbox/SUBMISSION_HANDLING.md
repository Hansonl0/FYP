# Submission Data Handling
## How the Sandbox Works with Your Database

## Your Current Submission Storage

Your database stores submissions in **two ways**:

### 1. GitHub Repository (repoUrl)
```prisma
submission.repoUrl = "https://github.com/student/assignment-repo"
```

**Flow:**
```
Database (repoUrl string)
  ↓
Auto-Grading Service
  ↓
GitHub API (clone repo)
  ↓
Temporary directory
  ↓
Sandbox executes code
  ↓
Results saved back to database
```

### 2. Direct File Content (fileContent)
```prisma
submission.fileContent = "function max(a,b) { return a > b ? a : b; }"
submission.fileName = "solution.js"
submission.fileLanguage = "javascript"
```

**Flow:**
```
Database (code string)
  ↓
Auto-Grading Service
  ↓
Write to temporary file
  ↓
Sandbox executes code
  ↓
Results saved back to database
```

## How the Sandbox Works

### Step 1: Retrieve Submission
```typescript
// From database
const submission = await prisma.assignmentSubmission.findUnique({
  where: { id: submissionId },
  select: {
    repoUrl,           // NULL if file upload
    fileContent,       // NULL if repo submission
    fileName,
    fileLanguage
  }
});
```

### Step 2: Get Student Code (File System)
```typescript
if (submission.fileContent) {
  // Case 1: File uploaded - write to temp disk
  const tempDir = '/tmp/student-1234567890/';
  fs.writeFileSync(`${tempDir}/${fileName}`, submission.fileContent);
  studentCodePath = `${tempDir}/${fileName}`;
} else if (submission.repoUrl) {
  // Case 2: GitHub repo - clone to temp disk
  const tempDir = '/tmp/grading-1234567890/';
  git.clone(submission.repoUrl, tempDir);
  studentCodePath = `${tempDir}/main.js`;  // or detect main file
}
```

### Step 3: Get Reference Implementation
```typescript
// From assignment stored in database
const assignment = await prisma.assignment.findUnique({
  where: { id: assignmentId },
  select: {
    repoTemplate,      // Reference repo URL
    skeletonCode       // Or direct reference code
  }
});

if (assignment.skeletonCode) {
  // Direct code - write to temp disk
  const tempDir = '/tmp/ref-1234567890/';
  fs.writeFileSync(`${tempDir}/reference.js`, assignment.skeletonCode);
  refCodePath = `${tempDir}/reference.js`;
}
```

### Step 4: Execute in Sandbox
```typescript
// Now both are files on disk
const result = await runEnhancedGrading({
  referenceFile: refCodePath,      // /tmp/ref-xxx/reference.js
  submissionFile: studentCodePath,  // /tmp/student-xxx/solution.js
  testCases: [...],
  language: 'javascript'
});
```

### Step 5: Save Results
```typescript
// Results back to database
await prisma.assignmentSubmission.update({
  where: { id: submissionId },
  data: {
    autoGradeScore: 85,
    autoGradeFeedback: "3 of 4 tests passed...",
    gradingStatus: 'COMPLETED'
  }
});

// Detailed results in GradingResult table
await prisma.gradingResult.create({
  data: {
    submissionId,
    score: 85,
    feedback: "...",
    executionDetails: {
      counterexamples: [...],
      pathDeviations: [...]
    }
  }
});
```

### Step 6: Cleanup
```typescript
// Delete temporary directories
fs.rmSync('/tmp/student-xxx', { recursive: true });
fs.rmSync('/tmp/ref-xxx', { recursive: true });
```

## Complete Flow Diagram

```
┌─────────────────────────────────────────┐
│      Student Submits Assignment         │
├─────────────────────────────────────────┤
│ Option A: GitHub Repo                   │
│   POST /api/assignments/:id/submit      │
│   { repoUrl: "https://github.com/..." } │
│                                         │
│ Option B: File Upload                   │
│   POST /api/assignments/:id/submit-file │
│   { fileContent: "function max...",      │
│     fileName: "solution.js" }           │
└────────────┬────────────────────────────┘
             │
             ▼
┌──────────────────────────────┐
│   PostgreSQL Database        │
│                              │
│ AssignmentSubmission:        │
│ ├─ repoUrl: string (opt)     │
│ ├─ fileContent: string (opt) │
│ ├─ fileName: string          │
│ ├─ fileLanguage: string      │
│ └─ submissionType: string    │
└────────────┬─────────────────┘
             │
             ▼
┌──────────────────────────────────────┐
│   Auto-Grading Service               │
│                                      │
│  1. Read from database               │
│  2. Create temp directories:         │
│     /tmp/student-{id}/               │
│     /tmp/ref-{id}/                   │
│  3. Write code files to disk         │
└────────────┬─────────────────────────┘
             │
             ▼
┌──────────────────────────────────────┐
│   Grading Sandbox                    │
│                                      │
│  enhanced-test-runner.js:            │
│  ├─ Load reference code              │
│  ├─ Load student code                │
│  ├─ Run tests                        │
│  ├─ Compare outputs                  │
│  ├─ Detect path deviations           │
│  └─ Generate counterexamples         │
└────────────┬─────────────────────────┘
             │
             ▼
┌──────────────────────────────────────┐
│   Results                            │
│                                      │
│  {                                   │
│    score: 85,                        │
│    feedback: "...",                  │
│    counterexamples: [...],           │
│    pathDeviations: [...]             │
│  }                                   │
└────────────┬─────────────────────────┘
             │
             ▼
┌──────────────────────────────────────┐
│   PostgreSQL Database (Updated)      │
│                                      │
│ AssignmentSubmission:                │
│ ├─ autoGradeScore: 85                │
│ ├─ autoGradeFeedback: "..."          │
│ ├─ gradingStatus: "COMPLETED"        │
│ └─ gradedAt: 2026-01-30T07:04:59Z    │
│                                      │
│ GradingResult:                       │
│ ├─ score: 85                         │
│ ├─ feedback: "..."                   │
│ └─ executionDetails: {               │
│     counterexamples: [...],          │
│     pathDeviations: [...]            │
│   }                                  │
└──────────────────────────────────────┘
             │
             ▼
┌──────────────────────────────────────┐
│   Frontend Display                   │
│                                      │
│   Student views:                     │
│   ├─ Overall score                   │
│   ├─ Pass/Fail verdict               │
│   ├─ Detailed feedback               │
│   ├─ Counterexamples                 │
│   └─ Suggestions                     │
└──────────────────────────────────────┘
```

## Key Points

### 1. No Direct File Storage in Database
✅ Your database stores **references to code**, not files
- `repoUrl` for GitHub submissions
- `fileContent` as TEXT for uploads
- Both are text/string data

### 2. Sandbox Always Works with Files
✅ The sandbox **MUST have code on disk** to execute it
- JavaScript: Needs `.js` file to parse
- Java: Needs `.java` file to compile
- Python: Needs `.py` file to run

### 3. Temporary Files Are Cleaned Up
✅ No permanent files created on disk
- Create temp directory with unique ID
- Write code files there
- Execute
- Delete after done

### 4. All Results Saved to Database
✅ Grading results are permanent
- Scores saved
- Feedback stored
- Details in JSON
- Searchable by students/instructors

## Implementation in Your Code

The `auto-grading.service.ts` I provided handles **ALL of this**:

```typescript
private async getStudentCode(submission): Promise<...> {
  // Handles both database storage types
  if (submission.fileContent) {
    // File upload case
    fs.writeFileSync(path, submission.fileContent);
  } else if (submission.repoUrl) {
    // GitHub case
    cloneRepository(submission.repoUrl);
  }
}
```

## Docker Integration

### With Docker per Job:
```
Database → Auto-Grading Service → Write to /tmp/
                                         ↓
                            Docker: --volume /tmp/:/job
                                         ↓
                            Container runs sandbox
                                         ↓
                            Results → Database
                                         ↓
                            Delete /tmp/
```

### With Docker Backend Only:
```
Database → Auto-Grading Service (inside backend container)
                        ↓
            Write to /tmp/ (inside container)
                        ↓
            Run sandbox (same container)
                        ↓
            Results → Database
                        ↓
            Cleanup (same container)
```

## Summary

| Step | Input | Storage | Process | Output |
|------|-------|---------|---------|--------|
| 1 | Student code | Database (repoUrl or fileContent) | Read | Text string |
| 2 | Reference code | Database (skeletonCode or repoTemplate) | Read | Text string |
| 3 | Both codes | Disk (temporary files) | Create | Paths to .js/.py/.java files |
| 4 | Test cases | Database | Read | Array of test objects |
| 5 | Files + tests | Sandbox memory | Execute | Results object |
| 6 | Results | Database | Write | Scores, feedback, details |
| 7 | Temp files | Disk | Delete | Cleanup |

**Your submission system is perfectly compatible with the sandbox!**
