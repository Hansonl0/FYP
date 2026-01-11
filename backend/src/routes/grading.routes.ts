import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth';
import { PrismaClient, UserRole, RubricType } from '@prisma/client';
import gradingService from '../services/grading.service';

const router = Router();
const prisma = new PrismaClient();

// All routes require authentication
router.use(authenticate);

/**
 * GET /api/assignments/:id/rubrics - Get all rubrics for an assignment
 */
router.get('/assignments/:id/rubrics', async (req, res, next) => {
  try {
    const { id: assignmentId } = req.params;

    const rubrics = await prisma.gradingRubric.findMany({
      where: { assignmentId },
      include: {
        testCases: {
          orderBy: { createdAt: 'asc' },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    res.json({ rubrics });
  } catch (error) {
    next(error);
  }
});

/**
 * POST /api/assignments/:id/rubrics - Create a rubric for an assignment
 * Instructor/Admin only
 */
router.post(
  '/assignments/:id/rubrics',
  authorize(UserRole.INSTRUCTOR, UserRole.ADMIN),
  async (req, res, next) => {
    try {
      const { id: assignmentId } = req.params;
      const { type, name, description, configuration, weight, maxScore, testCases } = req.body;

      // Validate required fields
      if (!type || !name || weight === undefined || maxScore === undefined) {
        return res.status(400).json({
          error: 'Missing required fields: type, name, weight, maxScore',
        });
      }

      // Validate rubric type
      if (!Object.values(RubricType).includes(type)) {
        return res.status(400).json({
          error: `Invalid rubric type. Must be one of: ${Object.values(RubricType).join(', ')}`,
        });
      }

      // Create rubric with test cases
      const rubric = await prisma.gradingRubric.create({
        data: {
          assignmentId,
          type,
          name,
          description: description || null,
          configuration: configuration || {},
          weight: parseFloat(weight),
          maxScore: parseFloat(maxScore),
          testCases: testCases
            ? {
                create: testCases.map((tc: any) => ({
                  name: tc.name,
                  description: tc.description || null,
                  input: tc.input || null,
                  expectedOutput: tc.expectedOutput || null,
                  timeout: tc.timeout || 5000,
                  weight: tc.weight || 1.0,
                  isHidden: tc.isHidden || false,
                })),
              }
            : undefined,
        },
        include: {
          testCases: true,
        },
      });

      res.status(201).json({ rubric });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * PUT /api/rubrics/:id - Update a rubric
 * Instructor/Admin only
 */
router.put(
  '/rubrics/:id',
  authorize(UserRole.INSTRUCTOR, UserRole.ADMIN),
  async (req, res, next) => {
    try {
      const { id } = req.params;
      const { name, description, configuration, weight, maxScore } = req.body;

      const rubric = await prisma.gradingRubric.update({
        where: { id },
        data: {
          name,
          description,
          configuration,
          weight: weight !== undefined ? parseFloat(weight) : undefined,
          maxScore: maxScore !== undefined ? parseFloat(maxScore) : undefined,
        },
        include: {
          testCases: true,
        },
      });

      res.json({ rubric });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * DELETE /api/rubrics/:id - Delete a rubric
 * Instructor/Admin only
 */
router.delete(
  '/rubrics/:id',
  authorize(UserRole.INSTRUCTOR, UserRole.ADMIN),
  async (req, res, next) => {
    try {
      const { id } = req.params;

      await prisma.gradingRubric.delete({
        where: { id },
      });

      res.json({ success: true, message: 'Rubric deleted successfully' });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * POST /api/rubrics/:id/test-cases - Add test case to rubric
 * Instructor/Admin only
 */
router.post(
  '/rubrics/:id/test-cases',
  authorize(UserRole.INSTRUCTOR, UserRole.ADMIN),
  async (req, res, next) => {
    try {
      const { id: rubricId } = req.params;
      const { name, description, input, expectedOutput, timeout, weight, isHidden } = req.body;

      if (!name) {
        return res.status(400).json({ error: 'Test case name is required' });
      }

      const testCase = await prisma.testCase.create({
        data: {
          rubricId,
          name,
          description: description || null,
          input: input || null,
          expectedOutput: expectedOutput || null,
          timeout: timeout || 5000,
          weight: weight || 1.0,
          isHidden: isHidden || false,
        },
      });

      res.status(201).json({ testCase });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * PUT /api/test-cases/:id - Update test case
 * Instructor/Admin only
 */
router.put(
  '/test-cases/:id',
  authorize(UserRole.INSTRUCTOR, UserRole.ADMIN),
  async (req, res, next) => {
    try {
      const { id } = req.params;
      const { name, description, input, expectedOutput, timeout, weight, isHidden } = req.body;

      const testCase = await prisma.testCase.update({
        where: { id },
        data: {
          name,
          description,
          input,
          expectedOutput,
          timeout,
          weight: weight !== undefined ? parseFloat(weight) : undefined,
          isHidden,
        },
      });

      res.json({ testCase });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * DELETE /api/test-cases/:id - Delete test case
 * Instructor/Admin only
 */
router.delete(
  '/test-cases/:id',
  authorize(UserRole.INSTRUCTOR, UserRole.ADMIN),
  async (req, res, next) => {
    try {
      const { id } = req.params;

      await prisma.testCase.delete({
        where: { id },
      });

      res.json({ success: true, message: 'Test case deleted successfully' });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * PUT /api/assignments/:id/auto-grading - Toggle auto-grading for assignment
 * Instructor/Admin only
 */
router.put(
  '/assignments/:id/auto-grading',
  authorize(UserRole.INSTRUCTOR, UserRole.ADMIN),
  async (req, res, next) => {
    try {
      const { id: assignmentId } = req.params;
      const { enabled } = req.body;

      if (enabled === undefined) {
        return res.status(400).json({ error: 'enabled field is required (true/false)' });
      }

      const assignment = await prisma.assignment.update({
        where: { id: assignmentId },
        data: { autoGradingEnabled: !!enabled },
      });

      res.json({
        success: true,
        assignment,
        message: `Auto-grading ${enabled ? 'enabled' : 'disabled'} for assignment`,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * POST /api/submissions/:id/grade-auto - Trigger auto-grading for a submission
 * Instructor/Admin only (manual trigger)
 */
router.post(
  '/submissions/:id/grade-auto',
  authorize(UserRole.INSTRUCTOR, UserRole.ADMIN),
  async (req, res, next) => {
    try {
      const { id: submissionId } = req.params;

      // Check if submission exists
      const submission = await prisma.assignmentSubmission.findUnique({
        where: { id: submissionId },
        include: {
          assignment: true,
        },
      });

      if (!submission) {
        return res.status(404).json({ error: 'Submission not found' });
      }

      // Trigger grading asynchronously
      // In production, this would add to a queue
      gradingService.executeGrading(submissionId).catch((error) => {
        console.error(`[API] Auto-grading failed for submission ${submissionId}:`, error);
      });

      res.json({
        success: true,
        message: 'Auto-grading started',
        submissionId,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * GET /api/submissions/:id/grading-results - Get detailed grading results
 */
router.get('/submissions/:id/grading-results', async (req, res, next) => {
  try {
    const { id: submissionId } = req.params;
    const user = req.user as any;

    // Fetch submission with results
    const submission = await prisma.assignmentSubmission.findUnique({
      where: { id: submissionId },
      include: {
        assignment: {
          include: {
            module: {
              include: {
                course: true,
              },
            },
          },
        },
        gradingResults: {
          include: {
            rubric: {
              include: {
                testCases: true,
              },
            },
          },
        },
        student: {
          select: {
            id: true,
            name: true,
            username: true,
          },
        },
      },
    });

    if (!submission) {
      return res.status(404).json({ error: 'Submission not found' });
    }

    // Permission check: student can only see their own, instructor/admin can see all
    const isStudent = user.role === UserRole.STUDENT;
    const isOwner = submission.studentId === user.id;
    const isInstructor =
      user.role === UserRole.INSTRUCTOR &&
      submission.assignment.module.course.instructorId === user.id;
    const isAdmin = user.role === UserRole.ADMIN;

    if (isStudent && !isOwner) {
      return res.status(403).json({ error: 'Not authorized to view this submission' });
    }

    if (!isOwner && !isInstructor && !isAdmin) {
      return res.status(403).json({ error: 'Not authorized to view this submission' });
    }

    res.json({
      submission: {
        id: submission.id,
        status: submission.status,
        gradingStatus: submission.gradingStatus,
        autoGradeScore: submission.autoGradeScore,
        autoGradeFeedback: submission.autoGradeFeedback,
        manualGradeScore: submission.manualGradeScore,
        finalScore: submission.finalScore,
        submittedAt: submission.submittedAt,
        gradedAt: submission.gradedAt,
      },
      results: submission.gradingResults.map((result) => ({
        id: result.id,
        rubricName: result.rubric.name,
        rubricType: result.rubric.type,
        score: result.score,
        maxScore: result.maxScore,
        passed: result.passed,
        feedback: result.feedback,
        executionDetails: result.executionDetails,
        gradedAt: result.gradedAt,
        testCases: result.rubric.testCases
          .filter((tc) => !tc.isHidden || !isStudent) // Hide hidden tests from students
          .map((tc) => ({
            id: tc.id,
            name: tc.name,
            description: tc.description,
            isHidden: tc.isHidden,
          })),
      })),
    });
  } catch (error) {
    next(error);
  }
});

export default router;
