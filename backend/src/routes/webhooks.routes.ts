import { Router } from 'express';
import { PrismaClient, GradingStatus } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

/**
 * POST /api/webhooks/grading-results
 * Receives execution results from GitHub Actions workflow
 */
router.post('/grading-results', async (req, res) => {
  try {
    const {
      submission_id,
      stdout,
      stderr,
      exit_code,
      test_results,
      execution_time,
      workflow_run_id,
    } = req.body;

    console.log(`[Webhook] Received grading results for submission ${submission_id}`);

    // Verify webhook token
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (token !== process.env.WEBHOOK_SECRET) {
      console.warn('[Webhook] Unauthorized webhook attempt');
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Check if this is a view-only execution (starts with 'view-')
    const isViewOnly = submission_id.startsWith('view-');
    const actualSubmissionId = isViewOnly ? submission_id.substring(5) : submission_id;

    // Fetch submission with assignment and rubrics
    const submission = await prisma.assignmentSubmission.findUnique({
      where: { id: actualSubmissionId },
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
      },
    });

    if (!submission) {
      console.error(`[Webhook] Submission ${actualSubmissionId} not found`);
      return res.status(404).json({ error: 'Submission not found' });
    }

    // If view-only, just store output in a temporary field and don't update grading
    if (isViewOnly) {
      console.log(`[Webhook] View-only execution for submission ${actualSubmissionId}`);
      
      // Store output in submission for instructor to view
      await prisma.assignmentSubmission.update({
        where: { id: actualSubmissionId },
        data: {
          // Store in a JSON field for temporary viewing
          // You could add a viewOutput field to the schema, or use existing field
          autoGradeFeedback: `## Code Output (View Only)\n\n**stdout:**\n\`\`\`\n${stdout || 'No output'}\n\`\`\`\n\n**stderr:**\n\`\`\`\n${stderr || 'No errors'}\n\`\`\`\n\n**Exit Code:** ${exit_code}`,
        },
      });

      return res.json({ success: true, message: 'View-only output stored' });
    }

    // Process test results and calculate scores
    const gradingResults: Array<{
      rubricId: string;
      score: number;
      maxScore: number;
      passed: boolean;
      feedback: string;
      executionDetails: any;
    }> = [];

    // Map test results to rubrics
    if (test_results && Array.isArray(test_results)) {
      for (const rubric of submission.assignment.gradingRubrics) {
        // Find test results for this rubric
        const rubricTestCases = rubric.testCases;
        const rubricResults = test_results.filter((tr: any) =>
          rubricTestCases.some((tc) => tc.name === tr.name)
        );

        if (rubricResults.length > 0) {
          const passedCount = rubricResults.filter((r: any) => r.passed).length;
          const totalCount = rubricResults.length;
          const score = (passedCount / totalCount) * rubric.maxScore;
          const passed = passedCount === totalCount;

          let feedback = `✅ Passed ${passedCount}/${totalCount} test cases\n\n`;
          rubricResults.forEach((result: any) => {
            const icon = result.passed ? '✓' : '✗';
            feedback += `${icon} **${result.name}**\n`;
            if (result.expected && result.actual) {
              feedback += `  Expected: \`${result.expected}\`\n`;
              feedback += `  Got: \`${result.actual}\`\n`;
            }
            if (result.error) {
              feedback += `  Error: ${result.error}\n`;
            }
            feedback += '\n';
          });

          gradingResults.push({
            rubricId: rubric.id,
            score,
            maxScore: rubric.maxScore,
            passed,
            feedback,
            executionDetails: {
              stdout,
              stderr,
              exitCode: exit_code,
              executionTime: execution_time,
              testResults: rubricResults,
              workflowRunId: workflow_run_id,
            },
          });
        }
      }
    }

    // If no test results matched, create a generic result
    if (gradingResults.length === 0 && submission.assignment.gradingRubrics.length > 0) {
      const rubric = submission.assignment.gradingRubrics[0];
      const passed = exit_code === 0;
      const score = passed ? rubric.maxScore : 0;

      gradingResults.push({
        rubricId: rubric.id,
        score,
        maxScore: rubric.maxScore,
        passed,
        feedback: passed
          ? 'Code executed successfully'
          : `Code failed with exit code ${exit_code}`,
        executionDetails: {
          stdout,
          stderr,
          exitCode: exit_code,
          executionTime: execution_time,
          workflowRunId: workflow_run_id,
        },
      });
    }

    // Save grading results to database
    for (const result of gradingResults) {
      // Check if result already exists (avoid duplicates)
      const existing = await prisma.gradingResult.findFirst({
        where: {
          submissionId: submission.id,
          rubricId: result.rubricId,
        },
      });

      if (existing) {
        // Update existing result
        await prisma.gradingResult.update({
          where: { id: existing.id },
          data: {
            score: result.score,
            maxScore: result.maxScore,
            passed: result.passed,
            feedback: result.feedback,
            executionDetails: result.executionDetails,
          },
        });
      } else {
        // Create new result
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
    }

    // Calculate final score (weighted average)
    const totalScore = calculateFinalScore(submission.assignment.gradingRubrics, gradingResults);
    const overallFeedback = generateFeedback(gradingResults, submission.assignment.gradingRubrics);

    // Update submission with auto-grade results
    await prisma.assignmentSubmission.update({
      where: { id: submission_id },
      data: {
        autoGradeScore: totalScore,
        autoGradeFeedback: overallFeedback,
        gradingStatus: GradingStatus.COMPLETED,
        finalScore: totalScore, // Auto-grade becomes final score
        gradedAt: new Date(),
      },
    });

    console.log(
      `[Webhook] Successfully processed grading results for submission ${submission_id}: ${totalScore}%`
    );

    res.json({ success: true, score: totalScore });
  } catch (error: any) {
    console.error('[Webhook] Error processing grading results:', error);
    res.status(500).json({ error: 'Failed to process grading results' });
  }
});

/**
 * Calculate weighted final score
 */
function calculateFinalScore(rubrics: any[], results: any[]): number {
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
function generateFeedback(results: any[], rubrics: any[]): string {
  let feedback = '# Auto-Grading Results\n\n';
  feedback += '*Executed via GitHub Actions*\n\n';
  feedback += '---\n\n';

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

export default router;
