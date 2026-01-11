import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class TemplateAssignmentService {
  /**
   * Create a template assignment
   */
  async createTemplateAssignment(data: {
    templateId: string;
    title: string;
    description: string;
    repoTemplate?: string;
    skeletonCode?: string;
    fileName?: string;
    language?: string;
    order?: number;
  }) {
    // If order not provided, get next order number
    if (data.order === undefined) {
      const lastAssignment = await prisma.templateAssignment.findFirst({
        where: { templateId: data.templateId },
        orderBy: { order: 'desc' },
      });
      data.order = (lastAssignment?.order || 0) + 1;
    }

    return await prisma.templateAssignment.create({
      data,
    });
  }

  /**
   * Get all assignments for a template
   */
  async getTemplateAssignments(templateId: string) {
    return await prisma.templateAssignment.findMany({
      where: { templateId },
      orderBy: { order: 'asc' },
    });
  }

  /**
   * Get a single template assignment
   */
  async getTemplateAssignment(id: string) {
    return await prisma.templateAssignment.findUnique({
      where: { id },
      include: {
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
   * Update a template assignment
   */
  async updateTemplateAssignment(
    id: string,
    data: {
      title?: string;
      description?: string;
      repoTemplate?: string;
      skeletonCode?: string;
      fileName?: string;
      language?: string;
      order?: number;
    }
  ) {
    return await prisma.templateAssignment.update({
      where: { id },
      data,
    });
  }

  /**
   * Delete a template assignment
   */
  async deleteTemplateAssignment(id: string) {
    return await prisma.templateAssignment.delete({
      where: { id },
    });
  }

  /**
   * Reorder template assignments
   */
  async reorderTemplateAssignments(
    templateId: string,
    assignments: { id: string; order: number }[]
  ) {
    // Update all in transaction
    await prisma.$transaction(
      assignments.map(a =>
        prisma.templateAssignment.update({
          where: { id: a.id },
          data: { order: a.order },
        })
      )
    );

    return await this.getTemplateAssignments(templateId);
  }
}

export default new TemplateAssignmentService();
