import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth';
import { verifyCourseOwnership, verifyModuleOwnership } from '../middleware/courseOwnership';
import moduleService from '../services/module.service';
import { UserRole } from '@prisma/client';

const router = Router();

// All routes require authentication
router.use(authenticate);

/**
 * POST /api/courses/:courseId/modules - Create module in course
 * Accessible by instructors (own courses) and admins
 */
router.post(
  '/courses/:courseId/modules',
  authorize(UserRole.INSTRUCTOR, UserRole.ADMIN),
  verifyCourseOwnership,
  async (req, res, next) => {
    try {
      const { courseId } = req.params;
      const { title, description, order } = req.body;

      if (!title) {
        return res.status(400).json({ error: 'Title is required' });
      }

      // If order not provided, get next order number
      const moduleOrder = order ?? (await moduleService.getNextOrder(courseId));

      const module = await moduleService.createModule({
        title,
        description,
        order: moduleOrder,
        courseId,
      });

      res.status(201).json({ module });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * POST /api/courses/:courseId/modules/from-template - Create module from template
 * Accessible by instructors (own courses) and admins
 */
router.post(
  '/courses/:courseId/modules/from-template',
  authorize(UserRole.INSTRUCTOR, UserRole.ADMIN),
  verifyCourseOwnership,
  async (req, res, next) => {
    try {
      const { courseId } = req.params;
      const { templateId, syncWithTemplate, titleOverride, order } = req.body;

      if (!templateId) {
        return res.status(400).json({ error: 'Template ID is required' });
      }

      // If order not provided, get next order number
      const moduleOrder = order ?? (await moduleService.getNextOrder(courseId));

      const module = await moduleService.createModuleFromTemplate({
        courseId,
        templateId,
        syncWithTemplate: syncWithTemplate ?? false,
        order: moduleOrder,
        titleOverride,
      });

      res.status(201).json({
        module,
        message: 'Module created from template successfully',
      });
    } catch (error: any) {
      if (error.message === 'Template not found') {
        return res.status(404).json({ error: error.message });
      }
      next(error);
    }
  }
);

/**
 * GET /api/courses/:courseId/modules - Get all modules in course
 * Accessible by any authenticated user
 */
router.get('/courses/:courseId/modules', async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const modules = await moduleService.getCourseModules(courseId);
    res.json({ modules });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/modules/:id - Get module details
 * Accessible by any authenticated user
 */
router.get('/modules/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const module = await moduleService.getModule(id);

    if (!module) {
      return res.status(404).json({ error: 'Module not found' });
    }

    res.json({ module });
  } catch (error) {
    next(error);
  }
});

/**
 * PUT /api/modules/:id - Update module
 * Accessible by instructors (own courses) and admins
 */
router.put(
  '/modules/:id',
  authorize(UserRole.INSTRUCTOR, UserRole.ADMIN),
  verifyModuleOwnership,
  async (req, res, next) => {
    try {
      const { id } = req.params;
      const { title, description, order } = req.body;

      const module = await moduleService.updateModule(id, {
        title,
        description,
        order,
      });

      res.json({ module });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * DELETE /api/modules/:id - Delete module
 * Accessible by instructors (own courses) and admins
 */
router.delete(
  '/modules/:id',
  authorize(UserRole.INSTRUCTOR, UserRole.ADMIN),
  verifyModuleOwnership,
  async (req, res, next) => {
    try {
      const { id } = req.params;
      await moduleService.deleteModule(id);
      res.json({ success: true, message: 'Module deleted successfully' });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * PUT /api/courses/:courseId/modules/reorder - Reorder modules
 * Accessible by instructors (own courses) and admins
 */
router.put(
  '/courses/:courseId/modules/reorder',
  authorize(UserRole.INSTRUCTOR, UserRole.ADMIN),
  verifyCourseOwnership,
  async (req, res, next) => {
    try {
      const { courseId } = req.params;
      const { moduleOrders } = req.body;

      if (!moduleOrders || !Array.isArray(moduleOrders)) {
        return res.status(400).json({
          error: 'moduleOrders must be an array of {id, order}',
        });
      }

      const modules = await moduleService.reorderModules(courseId, moduleOrders);
      res.json({ success: true, modules });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
