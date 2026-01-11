import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class ModuleTemplateService {
  /**
   * Create a new module template
   */
  async createTemplate(data: {
    title: string;
    description?: string;
    category?: string;
    isPublic?: boolean;
    createdById: string;
  }) {
    return await prisma.moduleTemplate.create({
      data,
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            username: true,
          },
        },
        _count: {
          select: {
            modules: true,
            templateAssignments: true,
          },
        },
      },
    });
  }

  /**
   * Get all templates accessible to a user
   * (public templates + user's own private templates)
   */
  async getTemplates(userId: string, filters?: {
    category?: string;
    search?: string;
  }) {
    const where: any = {
      OR: [
        { isPublic: true },
        { createdById: userId },
      ],
    };

    if (filters?.category) {
      where.category = filters.category;
    }

    if (filters?.search) {
      where.OR = [
        { title: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    return await prisma.moduleTemplate.findMany({
      where,
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            username: true,
          },
        },
        _count: {
          select: {
            modules: true,
            templateAssignments: true,
          },
        },
      },
      orderBy: [
        { isPublic: 'desc' }, // Public templates first
        { updatedAt: 'desc' },
      ],
    });
  }

  /**
   * Get a single template with full details
   */
  async getTemplate(id: string) {
    return await prisma.moduleTemplate.findUnique({
      where: { id },
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            username: true,
            email: true,
          },
        },
        templateAssignments: {
          orderBy: { order: 'asc' },
        },
        modules: {
          select: {
            id: true,
            title: true,
            course: {
              select: {
                id: true,
                title: true,
                instructor: {
                  select: {
                    name: true,
                  },
                },
              },
            },
          },
        },
        _count: {
          select: {
            modules: true,
            templateAssignments: true,
          },
        },
      },
    });
  }

  /**
   * Update a template
   */
  async updateTemplate(
    id: string,
    data: {
      title?: string;
      description?: string;
      category?: string;
      isPublic?: boolean;
    }
  ) {
    return await prisma.moduleTemplate.update({
      where: { id },
      data,
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            username: true,
          },
        },
        _count: {
          select: {
            modules: true,
            templateAssignments: true,
          },
        },
      },
    });
  }

  /**
   * Delete a template
   */
  async deleteTemplate(id: string) {
    // Check if template is being used
    const template = await prisma.moduleTemplate.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            modules: true,
          },
        },
      },
    });

    if (template && template._count.modules > 0) {
      throw new Error(
        `Cannot delete template: ${template._count.modules} course(s) are using it. ` +
        `Modules using this template will be unlinked.`
      );
    }

    return await prisma.moduleTemplate.delete({
      where: { id },
    });
  }

  /**
   * Get templates created by a specific user
   */
  async getUserTemplates(userId: string) {
    return await prisma.moduleTemplate.findMany({
      where: { createdById: userId },
      include: {
        _count: {
          select: {
            modules: true,
            templateAssignments: true,
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });
  }

  /**
   * Get all unique categories
   */
  async getCategories() {
    const templates = await prisma.moduleTemplate.findMany({
      where: {
        category: { not: null },
      },
      select: {
        category: true,
      },
      distinct: ['category'],
    });

    return templates
      .map(t => t.category)
      .filter(c => c !== null)
      .sort();
  }

  /**
   * Clone a template (for forking)
   */
  async cloneTemplate(templateId: string, userId: string, newTitle?: string) {
    const original = await this.getTemplate(templateId);
    
    if (!original) {
      throw new Error('Template not found');
    }

    // Create new template
    const cloned = await prisma.moduleTemplate.create({
      data: {
        title: newTitle || `${original.title} (Copy)`,
        description: original.description,
        category: original.category,
        isPublic: false, // Clones are private by default
        createdById: userId,
        templateAssignments: {
          create: original.templateAssignments.map(a => ({
            title: a.title,
            description: a.description,
            repoTemplate: a.repoTemplate,
            skeletonCode: a.skeletonCode,
            fileName: a.fileName,
            language: a.language,
            order: a.order,
          })),
        },
      },
      include: {
        createdBy: {
          select: {
            id: true,
            name: true,
            username: true,
          },
        },
        templateAssignments: true,
      },
    });

    return cloned;
  }
}

export default new ModuleTemplateService();
