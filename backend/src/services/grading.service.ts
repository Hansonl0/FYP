import { PrismaClient, GradingStatus, RubricType } from '@prisma/client';

const prisma = new PrismaClient();

// Check if auto-grading is globally enabled
const isAutoGradingEnabled = (): boolean => {
  return process.env.ENABLE_AUTO_GRADING !== 'false';
};

export class GradingService {
  /**
   * Main orchestrator: Execute auto-grading for a submission
   */
  async executeGrading(submissionId: string): Promise<void> {
    // Check global flag
    if (!isAutoGradingEnabled()) {
      console.log('[GRADING] Auto-grading globally disabled');
      return;
    }

    try {
      // Update status to RUNNING
      await prisma.assignmentSubmission.update({
        where: { id: submissionId },
        data: { gradingStatus: GradingStatus.RUNNING },
      });

      // Fetch submission with assignment and rubrics
      const submission = await prisma.assignmentSubmission.findUnique({
        where: { id: submissionId },
        include: {
          assignment: {
            include: {
              gradingRubrics: {
                include: {
                  testCases: true,
                },
              },
            },
          },
          student: {
            select: {
              id: true,
              username: true,
              name: true,
            },
          },
        },
      });

      if (!submission) {
        throw new Error('Submission not found');
      }

      // Check if auto-grading is enabled for this assignment
      if (!submission.assignment.autoGradingEnabled) {
        console.log(`[GRADING] Auto-grading disabled for assignment ${submission.assignmentId}`);
        return;
      }

      // No rubrics = manual grading only
      if (submission.assignment.gradingRubrics.length === 0) {
        console.log(`[GRADING] No rubrics configured for assignment ${submission.assignmentId}`);
        await prisma.assignmentSubmission.update({
          where: { id: submissionId },
          data: { gradingStatus: GradingStatus.PENDING },
        });
        return;
      }

      console.log(`[GRADING] Starting auto-grading for submission ${submissionId}`);

      const gradingResults: Array<{
        rubricId: string;
        score: number;
        maxScore: number;
        passed: boolean;
        feedback: string;
        executionDetails: any;
      }> = [];

      // Process each rubric
      for (const rubric of submission.assignment.gradingRubrics) {
        try {
          let result;

          switch (rubric.type) {
            case RubricType.OUTPUT_MATCH:
              result = await this.gradeOutputMatch(submission, rubric);
              break;

            case RubricType.TEST_SUITE:
              result = await this.gradeTestSuite(submission, rubric);
              break;

            case RubricType.CODE_ANALYSIS:
              result = await this.gradeCodeAnalysis(submission, rubric);
              break;

            case RubricType.MANUAL:
              // Skip manual rubrics in auto-grading
              continue;

            default:
              console.warn(`[GRADING] Unknown rubric type: ${rubric.type}`);
              continue;
          }

          gradingResults.push({
            rubricId: rubric.id,
            score: result.score,
            maxScore: rubric.maxScore,
            passed: result.passed,
            feedback: result.feedback,
            executionDetails: result.executionDetails,
          });
        } catch (error: any) {
          console.error(`[GRADING] Error grading rubric ${rubric.id}:`, error);
          gradingResults.push({
            rubricId: rubric.id,
            score: 0,
            maxScore: rubric.maxScore,
            passed: false,
            feedback: `Grading error: ${error.message}`,
            executionDetails: { error: error.message },
          });
        }
      }

      // Save grading results
      for (const result of gradingResults) {
        await prisma.gradingResult.create({
          data: {
            submissionId: submission.id,
            rubricId: result.rubricId,
            score: result.score,
            maxScore: result.maxScore,
            passed: result.passed,
            feedback: result.feedback,
            executionDetails: result.executionDetails,
          },
        });
      }

      // Calculate final score (weighted average)
      const totalScore = this.calculateFinalScore(submission.assignment.gradingRubrics, gradingResults);
      const feedback = this.generateFeedback(gradingResults, submission.assignment.gradingRubrics);

      // Update submission with auto-grade
      await prisma.assignmentSubmission.update({
        where: { id: submissionId },
        data: {
          autoGradeScore: totalScore,
          autoGradeFeedback: feedback,
          gradingStatus: GradingStatus.COMPLETED,
          finalScore: totalScore, // For now, auto-grade is final score
        },
      });

      console.log(`[GRADING] Completed auto-grading for submission ${submissionId}: ${totalScore}%`);
    } catch (error: any) {
      console.error(`[GRADING] Failed to grade submission ${submissionId}:`, error);

      // Mark as failed
      await prisma.assignmentSubmission.update({
        where: { id: submissionId },
        data: {
          gradingStatus: GradingStatus.FAILED,
          autoGradeFeedback: `Auto-grading failed: ${error.message}. Please contact your instructor.`,
        },
      });
    }
  }

  /**
   * Grade using output matching (stdin/stdout comparison)
   */
  private async gradeOutputMatch(submission: any, rubric: any): Promise<{
    score: number;
    passed: boolean;
    feedback: string;
    executionDetails: any;
  }> {
    console.log(`[GRADING] Running OUTPUT_MATCH for rubric ${rubric.id}`);

    // For MVP, we'll simulate execution
    // In production, this would:
    // 1. Clone the student's repo
    // 2. Execute code in Docker sandbox
    // 3. Compare output with expected

    const testCases = rubric.testCases;
    const passedTests: string[] = [];
    const failedTests: string[] = [];
    const details: any[] = [];

    for (const testCase of testCases) {
      // Simulate test execution (placeholder)
      const passed = await this.runOutputTest(submission, testCase);

      if (passed) {
        passedTests.push(testCase.name);
      } else {
        failedTests.push(testCase.name);
      }

      details.push({
        testName: testCase.name,
        passed,
        expected: testCase.expectedOutput,
        // actual: would come from execution
      });
    }

    const passedCount = passedTests.length;
    const totalCount = testCases.length;
    const score = (passedCount / totalCount) * rubric.maxScore;
    const passed = passedCount === totalCount;

    let feedback = `✅ Passed ${passedCount}/${totalCount} test cases\n\n`;
    if (passedTests.length > 0) {
      feedback += `**Passed:** ${passedTests.join(', ')}\n`;
    }
    if (failedTests.length > 0) {
      feedback += `**Failed:** ${failedTests.join(', ')}\n`;
    }

    return {
      score,
      passed,
      feedback,
      executionDetails: { testResults: details },
    };
  }

  /**
   * Placeholder: Run a single output test
   * TODO: Implement actual code execution in Docker
   */
  private async runOutputTest(submission: any, testCase: any): Promise<boolean> {
    // PLACEHOLDER: In MVP, randomly pass/fail for demo
    // Real implementation would execute code and compare output
    return Math.random() > 0.3; // 70% pass rate for demo
  }

  /**
   * Grade using test suite (unit tests)
   * TODO: Implement in Phase 4
   */
  private async gradeTestSuite(submission: any, rubric: any): Promise<{
    score: number;
    passed: boolean;
    feedback: string;
    executionDetails: any;
  }> {
    return {
      score: 0,
      passed: false,
      feedback: 'Test suite grading not yet implemented.',
      executionDetails: { notImplemented: true },
    };
  }

  /**
   * Grade using code analysis (AST parsing)
   * TODO: Implement in Phase 5
   */
  private async gradeCodeAnalysis(submission: any, rubric: any): Promise<{
    score: number;
    passed: boolean;
    feedback: string;
    executionDetails: any;
  }> {
    return {
      score: 0,
      passed: false,
      feedback: 'Code analysis not yet implemented.',
      executionDetails: { notImplemented: true },
    };
  }

  /**
   * Calculate weighted final score
   */
  private calculateFinalScore(rubrics: any[], results: any[]): number {
    if (results.length === 0) return 0;

    let totalWeightedScore = 0;
    let totalWeight = 0;

    for (const result of results) {
      const rubric = rubrics.find((r) => r.id === result.rubricId);
      if (!rubric) continue;

      const normalizedScore = (result.score / result.maxScore) * 100;
      totalWeightedScore += normalizedScore * rubric.weight;
      totalWeight += rubric.weight;
    }

    return totalWeight > 0 ? totalWeightedScore / totalWeight : 0;
  }

  /**
   * Generate human-readable feedback
   */
  private generateFeedback(results: any[], rubrics: any[]): string {
    let feedback = '# Auto-Grading Results\n\n';

    for (const result of results) {
      const rubric = rubrics.find((r) => r.id === result.rubricId);
      if (!rubric) continue;

      const icon = result.passed ? '✅' : '❌';
      const percentage = ((result.score / result.maxScore) * 100).toFixed(1);

      feedback += `## ${icon} ${rubric.name}\n`;
      feedback += `**Score:** ${result.score.toFixed(1)}/${result.maxScore} (${percentage}%)\n\n`;
      feedback += `${result.feedback}\n\n`;
      feedback += '---\n\n';
    }

    return feedback;
  }
}

export default new GradingService();
