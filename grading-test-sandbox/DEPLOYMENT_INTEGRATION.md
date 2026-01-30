# Deployment Integration Guide
## Enhanced Grading System → Codespace LMS Platform

## Overview

This guide shows how to integrate the enhanced grading system into your existing Codespace LMS platform, implementing the workflow:

```
Student Code → Sandbox Runner → Test Suite → Result Analyzer → Feedback Generator
```

## Current LMS Architecture (From Your Codebase)

### Existing Flow:
```
Student → Submit Assignment (GitHub repo) → POST /api/assignments/:id/submit
                                          ↓
                            Instructor → Grade manually → PUT /api/submissions/:id/grade
```

### Enhanced Flow:
```
Student → Submit Assignment (GitHub repo) → POST /api/assignments/:id/submit
                                          ↓
                            Auto-Grading System (NEW!)
                                          ↓
                            Result → PUT /api/submissions/:id/grade (automatic)
                                          ↓
                            Student sees detailed feedback
```

## Integration Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     Frontend (React)                             │
│  - Submit Assignment                                             │
│  - View Grading Results                                          │
│  - See Counterexamples                                           │
└────────────────────┬────────────────────────────────────────────┘
                     │ HTTP/REST API
┌────────────────────▼────────────────────────────────────────────┐
│                Backend (Express + TypeScript)                    │
│                                                                   │
│  ┌──────────────┐    ┌─────────────────┐   ┌─────────────────┐ │
│  │ Assignment   │───▶│ Grading Service │──▶│ Feedback Service│ │
│  │ Controller   │    │   (NEW!)        │   │    (NEW!)       │ │
│  └──────────────┘    └────────┬────────┘   └─────────────────┘ │
│                               │                                  │
└───────────────────────────────┼──────────────────────────────────┘
                                │
                     ┌──────────▼───────────┐
                     │  Grading Sandbox     │
                     │  (Node.js Process)   │
                     │                      │
                     │  ┌────────────────┐  │
                     │  │ Path Deviation │  │
                     │  │   Detector     │  │
                     │  ├────────────────┤  │
                     │  │ Boundary Test  │  │
                     │  │   Generator    │  │
                     │  ├────────────────┤  │
                     │  │ Enhanced Test  │  │
                     │  │    Runner      │  │
                     │  └────────────────┘  │
                     └──────────────────────┘
```

## Step-by-Step Integration

### Step 1: Add Grading Service to Backend

Create `backend/src/services/auto-grading.service.ts`:

```typescript
import { runEnhancedGrading } from '../../grading-test-sandbox/runner/enhanced-test-runner';
import { testJavaCode } from '../../grading-test-sandbox/runner/enhanced-java-runner';
import { PrismaClient } from '@prisma/client';
import { Octokit } from '@octokit/rest';
import fs from 'fs';
import path from 'path';
import os from 'os';

const prisma = new PrismaClient();

interface GradingResult {
  score: number;
  grade: string;
  passed: boolean;
  feedback: string;
  counterexamples: any[];
  pathDeviations: any[];
  testResults: any;
}

export class AutoGradingService {
  
  /**
   * Main entry point: Grade a submission
   */
  async gradeSubmission(submissionId: string): Promise<GradingResult> {
    // 1. Get submission details
    const submission = await prisma.submission.findUnique({
      where: { id: submissionId },
      include: {
        assignment: {
          include: {
            module: {
              include: {
                course: true
              }
            }
          }
        },
        student: true
      }
    });

    if (!submission) {
      throw new Error('Submission not found');
    }

    // 2. Clone student repository
    const studentCode = await this.cloneRepository(submission.repoUrl);

    // 3. Get reference implementation
    const referenceCode = await this.getReferenceImplementation(
      submission.assignment
    );

    // 4. Get test cases
    const testCases = await this.getTestCases(submission.assignment.id);

    // 5. Detect language
    const language = this.detectLanguage(studentCode.mainFile);

    // 6. Run enhanced grading
    const gradingResult = await this.runGrading({
      referenceFile: referenceCode.filePath,
      submissionFile: studentCode.filePath,
      testCases: testCases,
      language: language
    });

    // 7. Save results to database
    await this.saveGradingResults(submissionId, gradingResult);

    // 8. Cleanup temporary files
    await this.cleanup([studentCode.tempDir, referenceCode.tempDir]);

    return gradingResult;
  }

  /**
   * Clone GitHub repository to temp directory
   */
  private async cloneRepository(repoUrl: string): Promise<{
    tempDir: string;
    filePath: string;
    mainFile: string;
  }> {
    const tempDir = path.join(os.tmpdir(), `grading-${Date.now()}`);
    fs.mkdirSync(tempDir, { recursive: true });

    // Use GitHub API or git clone
    const octokit = new Octokit({
      auth: process.env.GITHUB_TOKEN
    });

    // Parse repo URL: https://github.com/owner/repo
    const [, , , owner, repo] = repoUrl.split('/');

    // Get repository contents
    const { data } = await octokit.repos.getContent({
      owner,
      repo,
      path: '' // Root directory
    });

    // Find main file (e.g., index.js, main.py, Main.java)
    const mainFile = this.findMainFile(data);

    // Download main file
    const fileContent = await this.downloadFile(octokit, owner, repo, mainFile);
    const filePath = path.join(tempDir, mainFile);
    fs.writeFileSync(filePath, fileContent);

    return { tempDir, filePath, mainFile };
  }

  /**
   * Get reference implementation from assignment
   */
  private async getReferenceImplementation(assignment: any): Promise<{
    tempDir: string;
    filePath: string;
  }> {
    // Option 1: From assignment.referenceRepo
    if (assignment.referenceRepo) {
      return this.cloneRepository(assignment.referenceRepo);
    }

    // Option 2: From assignment.referenceCode field (new)
    if (assignment.referenceCode) {
      const tempDir = path.join(os.tmpdir(), `ref-${Date.now()}`);
      fs.mkdirSync(tempDir, { recursive: true });
      
      const ext = this.getFileExtension(assignment.language || 'javascript');
      const filePath = path.join(tempDir, `reference.${ext}`);
      fs.writeFileSync(filePath, assignment.referenceCode);
      
      return { tempDir, filePath };
    }

    throw new Error('No reference implementation found');
  }

  /**
   * Get test cases for assignment
   */
  private async getTestCases(assignmentId: string): Promise<any[]> {
    const testCases = await prisma.testCase.findMany({
      where: { assignmentId }
    });

    // Parse test cases from database
    return testCases.map(tc => JSON.parse(tc.input));
  }

  /**
   * Run enhanced grading based on language
   */
  private async runGrading(options: {
    referenceFile: string;
    submissionFile: string;
    testCases: any[];
    language: string;
  }): Promise<GradingResult> {
    
    const { referenceFile, submissionFile, testCases, language } = options;

    let result;

    switch (language) {
      case 'javascript':
      case 'typescript':
        result = await runEnhancedGrading({
          referenceFile,
          submissionFile,
          testCases,
          language: 'javascript',
          generateBoundary: true
        });
        break;

      case 'java':
        const javaResult = await testJavaCode(
          referenceFile,
          submissionFile,
          testCases
        );
        
        result = {
          success: true,
          testResults: javaResult,
          feedback: this.generateJavaFeedback(javaResult)
        };
        break;

      case 'python':
        // Use existing Python runner or enhanced one when available
        result = await this.runPythonGrading(
          referenceFile,
          submissionFile,
          testCases
        );
        break;

      default:
        throw new Error(`Unsupported language: ${language}`);
    }

    // Format result
    return {
      score: result.testResults.passPercentage,
      grade: this.calculateLetterGrade(result.testResults.passPercentage),
      passed: result.testResults.passPercentage >= 60,
      feedback: this.formatFeedback(result.feedback),
      counterexamples: result.testResults.counterexamples || [],
      pathDeviations: result.testResults.pathDeviations || [],
      testResults: result.testResults
    };
  }

  /**
   * Save grading results to database
   */
  private async saveGradingResults(
    submissionId: string,
    result: GradingResult
  ): Promise<void> {
    await prisma.submission.update({
      where: { id: submissionId },
      data: {
        grade: result.score,
        feedback: result.feedback,
        status: 'GRADED',
        gradedAt: new Date(),
        // Store detailed results in JSON field (add to schema)
        gradingDetails: JSON.stringify({
          counterexamples: result.counterexamples,
          pathDeviations: result.pathDeviations,
          testResults: result.testResults
        })
      }
    });
  }

  // Helper methods
  private detectLanguage(filename: string): string {
    const ext = path.extname(filename).toLowerCase();
    const langMap: Record<string, string> = {
      '.js': 'javascript',
      '.ts': 'typescript',
      '.py': 'python',
      '.java': 'java',
      '.cpp': 'cpp',
      '.c': 'c'
    };
    return langMap[ext] || 'javascript';
  }

  private findMainFile(files: any[]): string {
    // Priority: index.js, main.py, Main.java, etc.
    const priorities = [
      'index.js', 'index.ts', 'main.js', 'app.js',
      'main.py', '__main__.py',
      'Main.java', 'Solution.java'
    ];

    for (const priority of priorities) {
      const file = files.find((f: any) => f.name === priority);
      if (file) return file.name;
    }

    // Return first code file
    return files.find((f: any) => 
      /\.(js|ts|py|java)$/.test(f.name)
    )?.name || 'index.js';
  }

  private async downloadFile(
    octokit: Octokit,
    owner: string,
    repo: string,
    path: string
  ): Promise<string> {
    const { data } = await octokit.repos.getContent({
      owner,
      repo,
      path
    });

    if ('content' in data) {
      return Buffer.from(data.content, 'base64').toString('utf8');
    }

    throw new Error('File not found');
  }

  private getFileExtension(language: string): string {
    const extMap: Record<string, string> = {
      'javascript': 'js',
      'typescript': 'ts',
      'python': 'py',
      'java': 'java'
    };
    return extMap[language] || 'js';
  }

  private calculateLetterGrade(percentage: number): string {
    if (percentage >= 97) return 'A+';
    if (percentage >= 93) return 'A';
    if (percentage >= 90) return 'A-';
    if (percentage >= 87) return 'B+';
    if (percentage >= 83) return 'B';
    if (percentage >= 80) return 'B-';
    if (percentage >= 77) return 'C+';
    if (percentage >= 73) return 'C';
    if (percentage >= 70) return 'C-';
    if (percentage >= 60) return 'D';
    return 'F';
  }

  private formatFeedback(feedback: any): string {
    let text = feedback.summary + '\n\n';
    
    if (feedback.details.length > 0) {
      text += 'Details:\n' + feedback.details.join('\n') + '\n\n';
    }
    
    if (feedback.suggestions.length > 0) {
      text += 'Suggestions:\n';
      feedback.suggestions.forEach((s: string, i: number) => {
        text += `${i + 1}. ${s}\n`;
      });
    }
    
    return text;
  }

  private generateJavaFeedback(results: any): any {
    return {
      summary: results.passPercentage === 100 
        ? '✅ All tests passed!' 
        : `❌ ${results.failedTests}/${results.totalTests} tests failed`,
      details: results.compilationErrors.length > 0
        ? ['Compilation errors detected']
        : results.results.filter((r: any) => !r.passed).map((r: any) => 
            `Failed: ${JSON.stringify(r.testCase)}`
          ),
      suggestions: results.compilationErrors.length > 0
        ? ['Fix compilation errors first']
        : ['Check boundary conditions', 'Review comparison operators']
    };
  }

  private async runPythonGrading(
    refFile: string,
    subFile: string,
    testCases: any[]
  ): Promise<any> {
    // Implement Python grading (similar to JavaScript)
    // For now, use basic test runner
    return {
      success: true,
      testResults: { passPercentage: 0 },
      feedback: { summary: 'Python grading coming soon', details: [], suggestions: [] }
    };
  }

  private async cleanup(dirs: string[]): Promise<void> {
    for (const dir of dirs) {
      try {
        fs.rmSync(dir, { recursive: true, force: true });
      } catch (error) {
        console.error(`Cleanup error for ${dir}:`, error);
      }
    }
  }
}

export default new AutoGradingService();
```

### Step 2: Update Database Schema

Add to `backend/prisma/schema.prisma`:

```prisma
model Assignment {
  // ... existing fields
  
  // NEW: For auto-grading
  referenceRepo      String?   // GitHub repo with reference solution
  referenceCode      String?   // Or direct code input
  language           String?   // javascript, python, java
  autoGradeEnabled   Boolean   @default(false)
  
  testCases          TestCase[]
}

model TestCase {
  id            String   @id @default(uuid())
  assignmentId  String
  assignment    Assignment @relation(fields: [assignmentId], references: [id])
  
  input         String   // JSON string of test input
  expectedOutput String?  // Expected output (optional)
  description   String?  // Test description
  
  createdAt     DateTime @default(now())
}

model Submission {
  // ... existing fields
  
  // Enhanced for auto-grading
  gradingDetails String?  // JSON with counterexamples, path deviations, etc.
}
```

Run migration:
```bash
cd backend
npx prisma migrate dev --name add-auto-grading
```

### Step 3: Create Grading API Endpoint

Add to `backend/src/routes/grading.routes.ts`:

```typescript
import express from 'express';
import { authenticate } from '../middleware/auth.middleware';
import autoGradingService from '../services/auto-grading.service';

const router = express.Router();

/**
 * POST /api/submissions/:id/auto-grade
 * Trigger automatic grading for a submission
 */
router.post(
  '/submissions/:id/auto-grade',
  authenticate,
  async (req, res) => {
    try {
      const { id } = req.params;
      
      // Check if submission exists and user has permission
      const submission = await prisma.submission.findUnique({
        where: { id },
        include: {
          assignment: {
            include: {
              module: {
                include: {
                  course: true
                }
              }
            }
          }
        }
      });

      if (!submission) {
        return res.status(404).json({ error: 'Submission not found' });
      }

      // Check if auto-grading is enabled for this assignment
      if (!submission.assignment.autoGradeEnabled) {
        return res.status(400).json({ 
          error: 'Auto-grading not enabled for this assignment' 
        });
      }

      // Run grading (async - don't wait)
      const gradingPromise = autoGradingService.gradeSubmission(id);

      // Option 1: Wait for result (synchronous)
      const result = await gradingPromise;
      
      res.json({
        success: true,
        result: {
          score: result.score,
          grade: result.grade,
          passed: result.passed,
          feedback: result.feedback,
          counterexamples: result.counterexamples,
          pathDeviations: result.pathDeviations
        }
      });

      // Option 2: Return immediately (asynchronous)
      // res.json({
      //   success: true,
      //   message: 'Grading started',
      //   status: 'PENDING'
      // });
      // 
      // gradingPromise.then(() => {
      //   // Send notification to student when done
      // });

    } catch (error) {
      console.error('Auto-grading error:', error);
      res.status(500).json({ 
        error: 'Grading failed',
        details: error.message 
      });
    }
  }
);

/**
 * GET /api/submissions/:id/grading-details
 * Get detailed grading results including counterexamples
 */
router.get(
  '/submissions/:id/grading-details',
  authenticate,
  async (req, res) => {
    try {
      const { id } = req.params;
      
      const submission = await prisma.submission.findUnique({
        where: { id },
        select: {
          id: true,
          grade: true,
          feedback: true,
          gradingDetails: true,
          gradedAt: true
        }
      });

      if (!submission) {
        return res.status(404).json({ error: 'Submission not found' });
      }

      const details = submission.gradingDetails 
        ? JSON.parse(submission.gradingDetails)
        : null;

      res.json({
        submission: {
          id: submission.id,
          grade: submission.grade,
          feedback: submission.feedback,
          gradedAt: submission.gradedAt,
          details: details
        }
      });

    } catch (error) {
      console.error('Error fetching grading details:', error);
      res.status(500).json({ error: 'Failed to fetch grading details' });
    }
  }
);

export default router;
```

Register routes in `backend/src/index.ts`:
```typescript
import gradingRoutes from './routes/grading.routes';
app.use('/api', gradingRoutes);
```

### Step 4: Update Frontend Components

Create `frontend/src/components/AutoGradingResults.tsx`:

```typescript
import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  Alert,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemText,
  Divider
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';

interface AutoGradingResultsProps {
  submissionId: string;
}

export const AutoGradingResults: React.FC<AutoGradingResultsProps> = ({
  submissionId
}) => {
  const [details, setDetails] = React.useState<any>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    fetchGradingDetails();
  }, [submissionId]);

  const fetchGradingDetails = async () => {
    try {
      const response = await fetch(
        `/api/submissions/${submissionId}/grading-details`,
        {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        }
      );
      const data = await response.json();
      setDetails(data.submission);
    } catch (error) {
      console.error('Error fetching grading details:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Typography>Loading results...</Typography>;
  if (!details) return <Typography>No grading results available</Typography>;

  const gradingData = details.details;

  return (
    <Box sx={{ mt: 3 }}>
      <Card>
        <CardContent>
          {/* Grade Summary */}
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <Typography variant="h4" sx={{ mr: 2 }}>
              Grade: {details.grade}
            </Typography>
            <Chip 
              label={details.grade >= 60 ? 'PASSED' : 'FAILED'}
              color={details.grade >= 60 ? 'success' : 'error'}
              icon={details.grade >= 60 ? <CheckCircleIcon /> : <ErrorIcon />}
            />
          </Box>

          {/* Feedback */}
          <Alert severity={details.grade >= 60 ? 'success' : 'error'} sx={{ mb: 3 }}>
            {details.feedback}
          </Alert>

          {/* Counterexamples */}
          {gradingData?.counterexamples && gradingData.counterexamples.length > 0 && (
            <Accordion defaultExpanded>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography variant="h6">
                  🔍 Counterexamples Found ({gradingData.counterexamples.length})
                </Typography>
              </AccordionSummary>
              <AccordionDetails>
                <List>
                  {gradingData.counterexamples.map((ce: any, idx: number) => (
                    <React.Fragment key={idx}>
                      <ListItem>
                        <ListItemText
                          primary={`Example ${idx + 1}`}
                          secondary={
                            <Box component="span">
                              <Typography variant="body2">
                                <strong>Input:</strong> {JSON.stringify(ce.input)}
                              </Typography>
                              {ce.expected && (
                                <Typography variant="body2">
                                  <strong>Expected:</strong> {ce.expected}
                                </Typography>
                              )}
                              {ce.actual && (
                                <Typography variant="body2">
                                  <strong>Your output:</strong> {ce.actual}
                                </Typography>
                              )}
                              {ce.message && (
                                <Typography variant="body2" color="error">
                                  <strong>Issue:</strong> {ce.message}
                                </Typography>
                              )}
                            </Box>
                          }
                        />
                      </ListItem>
                      {idx < gradingData.counterexamples.length - 1 && <Divider />}
                    </React.Fragment>
                  ))}
                </List>
              </AccordionDetails>
            </Accordion>
          )}

          {/* Path Deviations */}
          {gradingData?.pathDeviations && gradingData.pathDeviations.length > 0 && (
            <Accordion>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography variant="h6">
                  ⚡ Path Deviations Detected ({gradingData.pathDeviations.length})
                </Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Alert severity="warning" sx={{ mb: 2 }}>
                  Your code takes different execution paths than expected
                </Alert>
                <List>
                  {gradingData.pathDeviations.map((pd: any, idx: number) => (
                    <ListItem key={idx}>
                      <ListItemText
                        primary={`Deviation ${idx + 1}: ${pd.type}`}
                        secondary={`Test input: ${JSON.stringify(pd.input)}`}
                      />
                    </ListItem>
                  ))}
                </List>
              </AccordionDetails>
            </Accordion>
          )}

          {/* Test Results Summary */}
          {gradingData?.testResults && (
            <Box sx={{ mt: 3, p: 2, bgcolor: 'background.default', borderRadius: 1 }}>
              <Typography variant="subtitle1" gutterBottom>
                📊 Test Summary
              </Typography>
              <Typography variant="body2">
                Tests passed: {gradingData.testResults.passedTests}/{gradingData.testResults.totalTests}
              </Typography>
              <Typography variant="body2">
                Score: {gradingData.testResults.passPercentage}%
              </Typography>
            </Box>
          )}
        </CardContent>
      </Card>
    </Box>
  );
};
```

Update `frontend/src/pages/student/AssignmentDetail.tsx` to trigger auto-grading:

```typescript
const handleAutoGrade = async () => {
  try {
    setGrading(true);
    const response = await fetch(
      `/api/submissions/${submissionId}/auto-grade`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const data = await response.json();
    
    if (data.success) {
      // Refresh submission data
      fetchSubmission();
      setSnackbar({
        open: true,
        message: 'Grading complete!',
        severity: 'success'
      });
    }
  } catch (error) {
    setSnackbar({
      open: true,
      message: 'Grading failed',
      severity: 'error'
    });
  } finally {
    setGrading(false);
  }
};

// Add button
<Button
  variant="contained"
  color="primary"
  onClick={handleAutoGrade}
  disabled={grading || !submission}
>
  {grading ? 'Grading...' : 'Run Auto-Grade'}
</Button>

// Show results
{submission?.gradedAt && (
  <AutoGradingResults submissionId={submission.id} />
)}
```

### Step 5: Workflow Integration

```
┌──────────────────────────────────────────────────────────────┐
│ COMPLETE WORKFLOW                                             │
├──────────────────────────────────────────────────────────────┤
│                                                               │
│ 1. Student submits GitHub repo                               │
│    POST /api/assignments/:id/submit                          │
│    { repoUrl: "https://github.com/student/assignment" }      │
│                                                               │
│ 2. Trigger auto-grading (automatic or manual)                │
│    POST /api/submissions/:id/auto-grade                      │
│                                                               │
│ 3. Grading Service:                                          │
│    ├─ Clone student repo                                     │
│    ├─ Get reference implementation                           │
│    ├─ Load test cases                                        │
│    ├─ Run enhanced grading sandbox                           │
│    │  ├─ Output testing                                      │
│    │  ├─ Path deviation detection                            │
│    │  ├─ Boundary test generation                            │
│    │  └─ Counterexample generation                           │
│    ├─ Analyze results                                        │
│    └─ Generate feedback                                      │
│                                                               │
│ 4. Save to database:                                         │
│    PUT /api/submissions/:id/grade                            │
│    {                                                          │
│      grade: 85,                                              │
│      feedback: "...",                                        │
│      gradingDetails: { counterexamples, pathDeviations }     │
│    }                                                          │
│                                                               │
│ 5. Student views results:                                    │
│    GET /api/submissions/:id/grading-details                  │
│    - Overall score                                           │
│    - Specific counterexamples                                │
│    - Suggestions for improvement                             │
│                                                               │
└──────────────────────────────────────────────────────────────┘
```

## Deployment Checklist

### Prerequisites
- [ ] Node.js 18+ installed
- [ ] PostgreSQL database running
- [ ] GitHub Personal Access Token (for cloning repos)
- [ ] grading-test-sandbox directory in backend

### Backend Setup
- [ ] Copy grading-test-sandbox to backend directory
- [ ] Install dependencies: `npm install acorn acorn-walk`
- [ ] Add schema changes and migrate database
- [ ] Create auto-grading.service.ts
- [ ] Create grading.routes.ts
- [ ] Register routes in index.ts
- [ ] Add GITHUB_TOKEN to .env

### Frontend Setup
- [ ] Create AutoGradingResults component
- [ ] Update AssignmentDetail page
- [ ] Add auto-grade button UI
- [ ] Test with sample assignment

### Testing
- [ ] Create test assignment with reference code
- [ ] Submit student solution
- [ ] Trigger auto-grading
- [ ] Verify results display correctly
- [ ] Test with Java submissions
- [ ] Test with Python submissions

## Environment Variables

Add to `backend/.env`:
```env
# Auto-Grading
GITHUB_TOKEN=your_github_personal_access_token
GRADING_TIMEOUT=300000  # 5 minutes
ENABLE_AUTO_GRADING=true
```

## Performance Considerations

### Async Grading (Recommended for Production)
Instead of synchronous grading, use a job queue:

```typescript
import Bull from 'bull';

const gradingQueue = new Bull('auto-grading', {
  redis: { host: 'localhost', port: 6379 }
});

// Add job
gradingQueue.add({
  submissionId: submission.id
});

// Process jobs
gradingQueue.process(async (job) => {
  const { submissionId } = job.data;
  await autoGradingService.gradeSubmission(submissionId);
});
```

Benefits:
- Non-blocking API responses
- Handle high submission volume
- Retry failed gradings
- Monitor progress

## Security Considerations

1. **Code Execution Isolation**
   - Run grading in Docker containers
   - Use VM.js for sandboxing
   - Limit execution time and resources

2. **Repository Access**
   - Validate GitHub URLs
   - Use read-only tokens
   - Limit file size downloads

3. **Rate Limiting**
   - Max submissions per student
   - Cooldown between submissions
   - Queue priority

## Next Steps

1. Test basic integration with JavaScript
2. Add Java support
3. Implement async grading queue
4. Add instructor test case management UI
5. Create grading dashboard for instructors
6. Add email notifications for grading completion

---

**Your platform is ready for this integration!** The existing architecture supports it perfectly.
