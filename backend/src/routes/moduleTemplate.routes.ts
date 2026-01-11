import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth';
import moduleTemplateService from '../services/moduleTemplate.service';
import templateAssignmentService from '../services/templateAssignment.service';
import { UserRole } from '@prisma/client';

const router = Router();

// All routes require authentication
router.use(authenticate);

/**
 * POST /api/module-templates - Create a new module template
 * Accessible by instructors and admins
 */
router.post(
  '/',
  authorize(UserRole.INSTRUCTOR, UserRole.ADMIN),
  async (req, res, next) => {
    try {
      const user = req.user as any;
      const { title, description, category, isPublic } = req.body;

      if (!title) {
        return res.status(400).json({ error: 'Title is required' });
      }

      const template = await moduleTemplateService.createTemplate({
        title,
        description,
        category,
        isPublic: isPublic || false,
        createdById: user.id,
      });

      res.status(201).json({
        template,
        message: 'Module template created successfully',
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * GET /api/module-templates - List all accessible templates
 * Accessible by all authenticated users
 */
router.get('/', async (req, res, next) => {
  try {
    const user = req.user as any;
    const { category, search } = req.query;

    const templates = await moduleTemplateService.getTemplates(user.id, {
      category: category as string,
      search: search as string,
    });

    res.json({ templates });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/module-templates/categories - Get all categories
 */
router.get('/categories', async (req, res, next) => {
  try {
    const categories = await moduleTemplateService.getCategories();
    res.json({ categories });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/module-templates/my-templates - Get user's templates
 * Accessible by instructors and admins
 */
router.get(
  '/my-templates',
  authorize(UserRole.INSTRUCTOR, UserRole.ADMIN),
  async (req, res, next) => {
    try {
      const user = req.user as any;
      const templates = await moduleTemplateService.getUserTemplates(user.id);
      res.json({ templates });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * GET /api/module-templates/:id - Get template details
 */
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const template = await moduleTemplateService.getTemplate(id);

    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }

    res.json({ template });
  } catch (error) {
    next(error);
  }
});

/**
 * PUT /api/module-templates/:id - Update template
 * Only creator or admin
 */
router.put(
  '/:id',
  authorize(UserRole.INSTRUCTOR, UserRole.ADMIN),
  async (req, res, next) => {
    try {
      const { id } = req.params;
      const user = req.user as any;
      const { title, description, category, isPublic } = req.body;

      // Check ownership
      const existing = await moduleTemplateService.getTemplate(id);
      if (!existing) {
        return res.status(404).json({ error: 'Template not found' });
      }

      if (existing.createdById !== user.id && user.role !== UserRole.ADMIN) {
        return res.status(403).json({
          error: 'You do not have permission to update this template',
        });
      }

      const template = await moduleTemplateService.updateTemplate(id, {
        title,
        description,
        category,
        isPublic,
      });

      res.json({
        template,
        message: 'Template updated successfully',
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * DELETE /api/module-templates/:id - Delete template
 * Only creator or admin
 */
router.delete(
  '/:id',
  authorize(UserRole.INSTRUCTOR, UserRole.ADMIN),
  async (req, res, next) => {
    try {
      const { id } = req.params;
      const user = req.user as any;

      // Check ownership
      const existing = await moduleTemplateService.getTemplate(id);
      if (!existing) {
        return res.status(404).json({ error: 'Template not found' });
      }

      if (existing.createdById !== user.id && user.role !== UserRole.ADMIN) {
        return res.status(403).json({
          error: 'You do not have permission to delete this template',
        });
      }

      await moduleTemplateService.deleteTemplate(id);

      res.json({ message: 'Template deleted successfully' });
    } catch (error: any) {
      if (error.message.includes('Cannot delete template')) {
        return res.status(400).json({ error: error.message });
      }
      next(error);
    }
  }
);

/**
 * POST /api/module-templates/:id/clone - Clone a template
 */
router.post('/:id/clone', async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = req.user as any;
    const { title } = req.body;

    const cloned = await moduleTemplateService.cloneTemplate(id, user.id, title);

    res.status(201).json({
      template: cloned,
      message: 'Template cloned successfully',
    });
  } catch (error) {
    next(error);
  }
});

// ===== Template Assignment Routes =====

/**
 * POST /api/module-templates/:id/assignments - Add assignment to template
 * Only creator or admin
 */
router.post(
  '/:id/assignments',
  authorize(UserRole.INSTRUCTOR, UserRole.ADMIN),
  async (req, res, next) => {
    try {
      const { id: templateId } = req.params;
      const user = req.user as any;
      const {
        title,
        description,
        repoTemplate,
        skeletonCode,
        fileName,
        language,
        order,
      } = req.body;

      if (!title || !description) {
        return res.status(400).json({
          error: 'Title and description are required',
        });
      }

      // Check ownership
      const template = await moduleTemplateService.getTemplate(templateId);
      if (!template) {
        return res.status(404).json({ error: 'Template not found' });
      }

      if (template.createdById !== user.id && user.role !== UserRole.ADMIN) {
        return res.status(403).json({
          error: 'You do not have permission to modify this template',
        });
      }

      const assignment = await templateAssignmentService.createTemplateAssignment({
        templateId,
        title,
        description,
        repoTemplate,
        skeletonCode,
        fileName,
        language,
        order,
      });

      res.status(201).json({
        assignment,
        message: 'Template assignment created successfully',
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * GET /api/module-templates/:id/assignments - Get all assignments for template
 */
router.get('/:id/assignments', async (req, res, next) => {
  try {
    const { id: templateId } = req.params;
    const assignments = await templateAssignmentService.getTemplateAssignments(
      templateId
    );
    res.json({ assignments });
  } catch (error) {
    next(error);
  }
});

/**
 * PUT /api/module-templates/:templateId/assignments/:assignmentId - Update template assignment
 */
router.put(
  '/:templateId/assignments/:assignmentId',
  authorize(UserRole.INSTRUCTOR, UserRole.ADMIN),
  async (req, res, next) => {
    try {
      const { templateId, assignmentId } = req.params;
      const user = req.user as any;

      // Check ownership
      const template = await moduleTemplateService.getTemplate(templateId);
      if (!template) {
        return res.status(404).json({ error: 'Template not found' });
      }

      if (template.createdById !== user.id && user.role !== UserRole.ADMIN) {
        return res.status(403).json({
          error: 'You do not have permission to modify this template',
        });
      }

      const assignment = await templateAssignmentService.updateTemplateAssignment(
        assignmentId,
        req.body
      );

      res.json({
        assignment,
        message: 'Template assignment updated successfully',
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * DELETE /api/module-templates/:templateId/assignments/:assignmentId - Delete template assignment
 */
router.delete(
  '/:templateId/assignments/:assignmentId',
  authorize(UserRole.INSTRUCTOR, UserRole.ADMIN),
  async (req, res, next) => {
    try {
      const { templateId, assignmentId } = req.params;
      const user = req.user as any;

      // Check ownership
      const template = await moduleTemplateService.getTemplate(templateId);
      if (!template) {
        return res.status(404).json({ error: 'Template not found' });
      }

      if (template.createdById !== user.id && user.role !== UserRole.ADMIN) {
        return res.status(403).json({
          error: 'You do not have permission to modify this template',
        });
      }

      await templateAssignmentService.deleteTemplateAssignment(assignmentId);

      res.json({ message: 'Template assignment deleted successfully' });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
