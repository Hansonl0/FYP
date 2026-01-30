import { runEnhancedGrading } from '../../grading-test-sandbox/runner/enhanced-test-runner';
import { testJavaCode } from '../../grading-test-sandbox/runner/enhanced-java-runner';
import { PrismaClient, GradingStatus } from '@prisma/client';
import { Octokit } from '@octokit/rest';
import fs from 'fs';
import path from 'path';
import os from 'os';

const prisma = new PrismaClient();

interface GradingResult {
  score: number;
  passed: boolean;
  feedback: string;
  counterexamples: any[];
  pathDeviations: any[];
  testResults: any;
}

export class AutoGradingService {
  
  /**
   * Main entry point: Grade a submission
   * Handles both GitHub repo URLs and direct file content submissions
   */
  async gradeSubmission(submissionId: string): Promise<GradingResult> {
    try {
      // 1. Get submission details
      const submission = await prisma.assignmentSubmission.findUnique({
        where: { id: submissionId },
        include: {
          assignment: {
            include: {
              module: {
                include: {
                  course: {
                    include: {
                      instructor: true
                    }
                  }
                }
              },
              gradingRubrics: {
                include: {
                  testCases: true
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

      // Update status to RUNNING
      await this.updateGradingStatus(submissionId, GradingStatus.RUNNING);

      // 2. Get student code (from either repoUrl or fileContent)
      const studentCode = await this.getStudentCode(submission);

      // 3. Get reference implementation
      const referenceCode = await this.getReferenceImplementation(
        submission.assignment
      );

      // 4. Get test cases from grading rubrics
      const testCases = this.extractTestCases(submission.assignment.gradingRubrics);

      // 5. Detect language
      const language = this.detectLanguage(studentCode.fileName);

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
      await this.cleanup([
        studentCode.tempDir, 
        referenceCode.tempDir
      ].filter(Boolean) as string[]);

      // 9. Update status to COMPLETED
      await this.updateGradingStatus(submissionId, GradingStatus.COMPLETED);

      return gradingResult;
    } catch (error: any) {
      // Update status to FAILED
      await this.updateGradingStatus(submissionId, GradingStatus.FAILED);
      throw error;
    }
  }

  /**
   * Get student code - handles both repoUrl and fileContent submissions
   */
  private async getStudentCode(submission: any): Promise<{
    tempDir?: string;
    filePath: string;
    fileName: string;
  }> {
    // Case 1: Direct file content (stored in database)
    if (submission.fileContent) {
      const tempDir = path.join(os.tmpdir(), `student-${Date.now()}`);
      fs.mkdirSync(tempDir, { recursive: true });
      
      const fileName = submission.fileName || this.getDefaultFileName(submission.fileLanguage);
      const filePath = path.join(tempDir, fileName);
      
      fs.writeFileSync(filePath, submission.fileContent);
      
      return { tempDir, filePath, fileName };
    }
    
    // Case 2: GitHub repository URL
    if (submission.repoUrl) {
      return this.cloneRepository(submission.repoUrl, submission.student.githubAccessToken);
    }
    
    throw new Error('No code found in submission (missing both fileContent and repoUrl)');
  }

  /**
   * Clone GitHub repository to temp directory
   */
  private async cloneRepository(
    repoUrl: string, 
    accessToken?: string
  ): Promise<{
    tempDir: string;
    filePath: string;
    fileName: string;
  }> {
    const tempDir = path.join(os.tmpdir(), `grading-${Date.now()}`);
    fs.mkdirSync(tempDir, { recursive: true });

    // Use GitHub API to fetch files
    const octokit = new Octokit({
      auth: accessToken || process.env.GITHUB_TOKEN
    });

    // Parse repo URL: https://github.com/owner/repo
    const urlParts = repoUrl.replace('https://github.com/', '').split('/');
    const owner = urlParts[0];
    const repo = urlParts[1];

    // Get repository contents
    const { data } = await octokit.repos.getContent({
      owner,
      repo,
      path: '' // Root directory
    });

    // Find main file
    const mainFile = Array.isArray(data) 
      ? this.findMainFile(data) 
      : data.name;

    // Download main file
    const fileContent = await this.downloadFile(octokit, owner, repo, mainFile);
    const filePath = path.join(tempDir, mainFile);
    fs.writeFileSync(filePath, fileContent);

    return { tempDir, filePath, fileName: mainFile };
  }

  /**
   * Get reference implementation from assignment
   */
  private async getReferenceImplementation(assignment: any): Promise<{
    tempDir?: string;
    filePath: string;
  }> {
    // Option 1: From assignment.repoTemplate (GitHub URL)
    if (assignment.repoTemplate) {
      const cloned = await this.cloneRepository(assignment.repoTemplate);
      return { tempDir: cloned.tempDir, filePath: cloned.filePath };
    }

    // Option 2: From assignment.skeletonCode (direct code)
    if (assignment.skeletonCode) {
      const tempDir = path.join(os.tmpdir(), `ref-${Date.now()}`);
      fs.mkdirSync(tempDir, { recursive: true });
      
      const fileName = assignment.fileName || this.getDefaultFileName(assignment.language);
      const filePath = path.join(tempDir, fileName);
      fs.writeFileSync(filePath, assignment.skeletonCode);
      
      return { tempDir, filePath };
    }

    throw new Error('No reference implementation found (missing both repoTemplate and skeletonCode)');
  }

  /**
   * Extract test cases from grading rubrics
   */
  private extractTestCases(rubrics: any[]): any[] {
    const testCases: any[] = [];
    
    for (const rubric of rubrics) {
      if (rubric.testCases && rubric.testCases.length > 0) {
        for (const testCase of rubric.testCases) {
          testCases.push({
            name: testCase.name,
            input: testCase.input,
            expectedOutput: testCase.expectedOutput,
            timeout: testCase.timeout,
            weight: testCase.weight,
            isHidden: testCase.isHidden
          });
        }
      }
    }
    
    // If no test cases defined, return basic test set
    if (testCases.length === 0) {
      return this.getDefaultTestCases();
    }
    
    return testCases;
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
        // TODO: Implement Python grading
        result = await this.runBasicGrading(
          referenceFile,
          submissionFile,
          testCases,
          'python'
        );
        break;

      default:
        throw new Error(`Unsupported language: ${language}`);
    }

    // Format result
    return {
      score: result.testResults.passPercentage || 0,
      passed: (result.testResults.passPercentage || 0) >= 60,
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
    await prisma.assignmentSubmission.update({
      where: { id: submissionId },
      data: {
        autoGradeScore: result.score,
        autoGradeFeedback: result.feedback,
        finalScore: result.score, // Can be overridden by instructor
        status: 'GRADED',
        gradedAt: new Date(),
        gradingStatus: GradingStatus.COMPLETED
      }
    });

    // Store detailed results in GradingResult table
    // This allows instructors to see counterexamples, path deviations, etc.
    const submission = await prisma.assignmentSubmission.findUnique({
      where: { id: submissionId },
      include: {
        assignment: {
          include: {
            gradingRubrics: true
          }
        }
      }
    });

    if (submission && submission.assignment.gradingRubrics.length > 0) {
      // Store result for first rubric (or create custom auto-grade rubric)
      const rubricId = submission.assignment.gradingRubrics[0].id;
      
      await prisma.gradingResult.create({
        data: {
          submissionId,
          rubricId,
          score: result.score,
          maxScore: 100,
          passed: result.passed,
          feedback: result.feedback,
          executionDetails: {
            counterexamples: result.counterexamples,
            pathDeviations: result.pathDeviations,
            testResults: result.testResults
          }
        }
      });
    }
  }

  /**
   * Update grading status
   */
  private async updateGradingStatus(
    submissionId: string,
    status: GradingStatus
  ): Promise<void> {
    await prisma.assignmentSubmission.update({
      where: { id: submissionId },
      data: { gradingStatus: status }
    });
  }

  // ============== HELPER METHODS ==============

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

  private getDefaultFileName(language?: string): string {
    const fileMap: Record<string, string> = {
      'javascript': 'index.js',
      'typescript': 'index.ts',
      'python': 'main.py',
      'java': 'Main.java'
    };
    return fileMap[language || 'javascript'] || 'code.txt';
  }

  private findMainFile(files: any[]): string {
    // Priority list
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
    const codeFile = files.find((f: any) => 
      /\.(js|ts|py|java|cpp|c)$/.test(f.name)
    );
    
    return codeFile?.name || 'index.js';
  }

  private async downloadFile(
    octokit: Octokit,
    owner: string,
    repo: string,
    filePath: string
  ): Promise<string> {
    const { data } = await octokit.repos.getContent({
      owner,
      repo,
      path: filePath
    });

    if ('content' in data) {
      return Buffer.from(data.content, 'base64').toString('utf8');
    }

    throw new Error('File not found or is a directory');
  }

  private getDefaultTestCases(): any[] {
    // Basic test cases if none provided
    return [
      { input: [1, 2, 3], name: 'Basic test 1' },
      { input: [0], name: 'Edge case: zero' },
      { input: [-1, -2], name: 'Edge case: negatives' }
    ];
  }

  private formatFeedback(feedback: any): string {
    if (typeof feedback === 'string') return feedback;
    
    let text = (feedback.summary || 'Grading complete') + '\n\n';
    
    if (feedback.details && feedback.details.length > 0) {
      text += 'Details:\n' + feedback.details.join('\n') + '\n\n';
    }
    
    if (feedback.suggestions && feedback.suggestions.length > 0) {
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
      details: results.compilationErrors && results.compilationErrors.length > 0
        ? ['Compilation errors detected']
        : results.results.filter((r: any) => !r.passed).map((r: any) => 
            `Failed: ${JSON.stringify(r.testCase)}`
          ),
      suggestions: results.compilationErrors && results.compilationErrors.length > 0
        ? ['Fix compilation errors first']
        : ['Check boundary conditions', 'Review comparison operators']
    };
  }

  private async runBasicGrading(
    refFile: string,
    subFile: string,
    testCases: any[],
    language: string
  ): Promise<any> {
    // Basic fallback for unsupported languages
    return {
      success: true,
      testResults: { 
        passPercentage: 0,
        passedTests: 0,
        totalTests: testCases.length,
        failedTests: testCases.length
      },
      feedback: { 
        summary: `${language} grading not yet implemented`, 
        details: [], 
        suggestions: ['Manual grading required'] 
      }
    };
  }

  private async cleanup(dirs: string[]): Promise<void> {
    for (const dir of dirs) {
      try {
        if (dir && fs.existsSync(dir)) {
          fs.rmSync(dir, { recursive: true, force: true });
        }
      } catch (error) {
        console.error(`Cleanup error for ${dir}:`, error);
      }
    }
  }
}

export default new AutoGradingService();
