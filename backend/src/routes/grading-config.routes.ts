import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth';
import { UserRole } from '@prisma/client';
import gradingConfigService from '../services/grading-config.service';

const router = Router();

// All routes require authentication
router.use(authenticate);

/**
 * GET /api/assignments/:id/grading-config
 * Get auto-grading configuration for an assignment
 * Accessible by instructors and admins
 */
router.get(
  '/assignments/:id/grading-config',
  authorize(UserRole.INSTRUCTOR, UserRole.ADMIN),
  async (req, res, next) => {
    try {
      const { id: assignmentId } = req.params;

      const config = await gradingConfigService.getGradingConfig(assignmentId);

      if (!config) {
        return res.status(404).json({ error: 'Assignment not found' });
      }

      res.json({ config });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * PUT /api/assignments/:id/grading-config
 * Update auto-grading configuration for an assignment
 * Accessible by instructors and admins
 */
router.put(
  '/assignments/:id/grading-config',
  authorize(UserRole.INSTRUCTOR, UserRole.ADMIN),
  async (req, res, next) => {
    try {
      const { id: assignmentId } = req.params;
      const configData = req.body;

      // Validate configuration
      const validation = gradingConfigService.validateGradingConfig({
        assignmentId,
        ...configData
      });

      if (!validation.valid) {
        return res.status(400).json({
          error: 'Invalid configuration',
          details: validation.errors
        });
      }

      const config = await gradingConfigService.updateGradingConfig({
        assignmentId,
        ...configData
      });

      res.json({
        success: true,
        config,
        message: 'Grading configuration updated successfully'
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * POST /api/assignments/:id/grading-config/toggle
 * Enable/disable auto-grading for an assignment
 * Accessible by instructors and admins
 */
router.post(
  '/assignments/:id/grading-config/toggle',
  authorize(UserRole.INSTRUCTOR, UserRole.ADMIN),
  async (req, res, next) => {
    try {
      const { id: assignmentId } = req.params;
      const { enabled } = req.body;

      if (typeof enabled !== 'boolean') {
        return res.status(400).json({ error: 'Boolean "enabled" value required' });
      }

      await gradingConfigService.toggleAutoGrading(assignmentId, enabled);

      res.json({
        success: true,
        enabled,
        message: `Auto-grading ${enabled ? 'enabled' : 'disabled'} for assignment`
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * POST /api/assignments/:id/grading-config/rubrics
 * Create a new rubric for an assignment
 * Accessible by instructors and admins
 */
router.post(
  '/assignments/:id/grading-config/rubrics',
  authorize(UserRole.INSTRUCTOR, UserRole.ADMIN),
  async (req, res, next) => {
    try {
      const { id: assignmentId } = req.params;
      const rubricData = req.body;

      if (!rubricData.name || !rubricData.type || !rubricData.weight || rubricData.maxScore === undefined) {
        return res.status(400).json({
          error: 'Rubric name, type, weight, and maxScore are required'
        });
      }

      const rubric = await gradingConfigService.createRubric(assignmentId, rubricData);

      res.status(201).json({
        success: true,
        rubric,
        message: 'Rubric created successfully'
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * DELETE /api/grading-config/rubrics/:id
 * Delete a rubric
 * Accessible by instructors and admins
 */
router.delete(
  '/grading-config/rubrics/:id',
  authorize(UserRole.INSTRUCTOR, UserRole.ADMIN),
  async (req, res, next) => {
    try {
      const { id: rubricId } = req.params;

      await gradingConfigService.deleteRubric(rubricId);

      res.json({
        success: true,
        message: 'Rubric deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * POST /api/grading-config/rubrics/:id/test-cases
 * Add test cases to a rubric
 * Accessible by instructors and admins
 */
router.post(
  '/grading-config/rubrics/:id/test-cases',
  authorize(UserRole.INSTRUCTOR, UserRole.ADMIN),
  async (req, res, next) => {
    try {
      const { id: rubricId } = req.params;
      const { testCases } = req.body;

      if (!Array.isArray(testCases) || testCases.length === 0) {
        return res.status(400).json({ error: 'Test cases array is required' });
      }

      const created = await gradingConfigService.addTestCases(rubricId, testCases);

      res.status(201).json({
        success: true,
        testCases: created,
        message: `${created.length} test case(s) added successfully`
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * DELETE /api/grading-config/test-cases/:id
 * Delete a test case
 * Accessible by instructors and admins
 */
router.delete(
  '/grading-config/test-cases/:id',
  authorize(UserRole.INSTRUCTOR, UserRole.ADMIN),
  async (req, res, next) => {
    try {
      const { id: testCaseId } = req.params;

      await gradingConfigService.deleteTestCase(testCaseId);

      res.json({
        success: true,
        message: 'Test case deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * POST /api/assignments/:id/grading-config/export
 * Export grading configuration as JSON
 * Accessible by instructors and admins
 */
router.post(
  '/assignments/:id/grading-config/export',
  authorize(UserRole.INSTRUCTOR, UserRole.ADMIN),
  async (req, res, next) => {
    try {
      const { id: assignmentId } = req.params;

      const configJson = await gradingConfigService.exportConfig(assignmentId);

      res.json({
        success: true,
        config: configJson,
        message: 'Configuration exported successfully'
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * POST /api/assignments/:id/grading-config/import
 * Import grading configuration from JSON
 * Accessible by instructors and admins
 */
router.post(
  '/assignments/:id/grading-config/import',
  authorize(UserRole.INSTRUCTOR, UserRole.ADMIN),
  async (req, res, next) => {
    try {
      const { id: assignmentId } = req.params;
      const { configJson } = req.body;

      if (!configJson || typeof configJson !== 'string') {
        return res.status(400).json({ error: 'Configuration JSON is required' });
      }

      const config = await gradingConfigService.importConfig(assignmentId, configJson);

      res.json({
        success: true,
        config,
        message: 'Configuration imported successfully'
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * POST /api/assignments/:id/grading-config/validate
 * Validate a grading configuration
 * Accessible by instructors and admins
 */
router.post(
  '/assignments/:id/grading-config/validate',
  authorize(UserRole.INSTRUCTOR, UserRole.ADMIN),
  async (req, res, next) => {
    try {
      const { id: assignmentId } = req.params;
      const configData = req.body;

      const validation = gradingConfigService.validateGradingConfig({
        assignmentId,
        ...configData
      });

      res.json({
        valid: validation.valid,
        errors: validation.errors,
        message: validation.valid ? 'Configuration is valid' : 'Configuration has errors'
      });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
