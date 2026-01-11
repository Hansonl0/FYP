import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class ModuleService {
  /**
   * Create a new module in a course
   */
  async createModule(data: {
    title: string;
    description?: string;
    order: number;
    courseId: string;
    templateId?: string;
    syncWithTemplate?: boolean;
  }) {
    return await prisma.module.create({
      data,
      include: {
        course: {
          select: {
            id: true,
            title: true,
            instructorId: true,
          },
        },
        template: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    });
  }

  /**
   * Create module from template
   * Automatically copies template assignments to the new module
   */
  async createModuleFromTemplate(data: {
    courseId: string;
    templateId: string;
    syncWithTemplate: boolean;
    order: number;
    titleOverride?: string;
  }) {
    // Get template with assignments
    const template = await prisma.moduleTemplate.findUnique({
      where: { id: data.templateId },
      include: {
        templateAssignments: {
          orderBy: { order: 'asc' },
        },
      },
    });

    if (!template) {
      throw new Error('Template not found');
    }

    // Create module with template link
    const module = await prisma.module.create({
      data: {
        title: data.titleOverride || template.title,
        description: template.description,
        order: data.order,
        courseId: data.courseId,
        templateId: data.templateId,
        syncWithTemplate: data.syncWithTemplate,
        // Create assignments from template
        assignments: {
          create: template.templateAssignments.map(ta => ({
            title: ta.title,
            description: ta.description,
            repoTemplate: ta.repoTemplate,
            skeletonCode: ta.skeletonCode,
            fileName: ta.fileName,
            language: ta.language,
          })),
        },
      },
      include: {
        course: {
          select: {
            id: true,
            title: true,
            instructorId: true,
          },
        },
        template: {
          select: {
            id: true,
            title: true,
            category: true,
          },
        },
        assignments: true,
        _count: {
          select: {
            lessons: true,
            assignments: true,
          },
        },
      },
    });

    return module;
  }

  /**
   * Get a single module with details
   */
  async getModule(id: string) {
    return await prisma.module.findUnique({
      where: { id },
      include: {
        course: {
          include: {
            instructor: {
              select: {
                id: true,
                name: true,
                username: true,
              },
            },
          },
        },
        lessons: {
          orderBy: { order: 'asc' },
        },
        assignments: {
          orderBy: { createdAt: 'desc' },
          include: {
            _count: {
              select: {
                submissions: true,
              },
            },
          },
        },
      },
    });
  }

  /**
   * Get all modules for a course
   */
  async getCourseModules(courseId: string) {
    return await prisma.module.findMany({
      where: { courseId },
      include: {
        _count: {
          select: {
            lessons: true,
            assignments: true,
          },
        },
      },
      orderBy: { order: 'asc' },
    });
  }

  /**
   * Update a module
   */
  async updateModule(
    id: string,
    data: {
      title?: string;
      description?: string;
      order?: number;
    }
  ) {
    return await prisma.module.update({
      where: { id },
      data,
      include: {
        course: true,
      },
    });
  }

  /**
   * Delete a module
   */
  async deleteModule(id: string) {
    return await prisma.module.delete({
      where: { id },
    });
  }

  /**
   * Reorder modules in a course
   */
  async reorderModules(courseId: string, moduleOrders: { id: string; order: number }[]) {
    // Use transaction to update all module orders
    const updates = moduleOrders.map((item) =>
      prisma.module.update({
        where: { id: item.id },
        data: { order: item.order },
      })
    );

    await prisma.$transaction(updates);

    // Return updated modules
    return await this.getCourseModules(courseId);
  }

  /**
   * Get next order number for a new module in a course
   */
  async getNextOrder(courseId: string): Promise<number> {
    const lastModule = await prisma.module.findFirst({
      where: { courseId },
      orderBy: { order: 'desc' },
      select: { order: true },
    });

    return lastModule ? lastModule.order + 1 : 1;
  }
}

export default new ModuleService();
