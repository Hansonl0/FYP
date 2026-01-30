import { PrismaClient, AssignmentStatus } from '@prisma/client';

const prisma = new PrismaClient();

export class AssignmentService {
  /**
   * Create a new assignment
   */
  async createAssignment(data: {
    title: string;
    description: string;
    moduleId: string;
    dueDate?: Date;
    repoTemplate?: string;
    skeletonCode?: string;
    fileName?: string;
    language?: string;
  }) {
    return await prisma.assignment.create({
      data,
      include: {
        module: {
          include: {
            course: {
              select: {
                id: true,
                title: true,
                instructorId: true,
              },
            },
          },
        },
      },
    });
  }

  /**
   * Update an assignment
   */
  async updateAssignment(
    id: string,
    data: {
      title?: string;
      description?: string;
      dueDate?: Date;
      repoTemplate?: string;
      skeletonCode?: string;
      fileName?: string;
      language?: string;
    }
  ) {
    return await prisma.assignment.update({
      where: { id },
      data,
      include: {
        module: {
          include: {
            course: true,
          },
        },
      },
    });
  }

  /**
   * Delete an assignment
   */
  async deleteAssignment(id: string) {
    return await prisma.assignment.delete({
      where: { id },
    });
  }

  /**
   * Get assignments for a module
   */
  async getModuleAssignments(moduleId: string) {
    return await prisma.assignment.findMany({
      where: { moduleId },
      include: {
        _count: {
          select: {
            submissions: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Get assignments for a course
   */
  async getCourseAssignments(courseId: string) {
    return await prisma.assignment.findMany({
      where: {
        module: {
          courseId,
        },
      },
      include: {
        module: {
          select: {
            id: true,
            title: true,
          },
        },
        _count: {
          select: {
            submissions: true,
          },
        },
      },
      orderBy: { dueDate: 'asc' },
    });
  }

  /**
   * Get a single assignment with details
   */
  async getAssignment(id: string) {
    return await prisma.assignment.findUnique({
      where: { id },
      include: {
        module: {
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
          },
        },
        submissions: {
          include: {
            student: {
              select: {
                id: true,
                name: true,
                username: true,
                email: true,
                avatarUrl: true,
              },
            },
          },
          orderBy: { submittedAt: 'desc' },
        },
      },
    });
  }

  /**
   * Submit an assignment (GitHub repo workflow)
   */
  async submitAssignment(assignmentId: string, studentId: string, repoUrl: string) {
    return await prisma.assignmentSubmission.upsert({
      where: {
        assignmentId_studentId: {
          assignmentId,
          studentId,
        },
      },
      update: {
        repoUrl,
        submissionType: 'CODESPACE',
        status: AssignmentStatus.SUBMITTED,
        submittedAt: new Date(),
      },
      create: {
        assignmentId,
        studentId,
        repoUrl,
        submissionType: 'CODESPACE',
        status: AssignmentStatus.SUBMITTED,
        submittedAt: new Date(),
      },
      include: {
        assignment: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    });
  }

  /**
   * Submit an assignment with file content (direct file submission)
   * Automatically triggers auto-grading if enabled
   */
  async submitAssignmentFile(
    assignmentId: string,
    studentId: string,
    fileContent: string,
    fileName?: string,
    fileLanguage?: string,
    submissionType: string = 'FILE_UPLOAD'
  ) {
    // Check if assignment has auto-grading enabled
    const assignment = await prisma.assignment.findUnique({
      where: { id: assignmentId },
      select: { autoGradingEnabled: true },
    });

    // Create or update submission
    const submission = await prisma.assignmentSubmission.upsert({
      where: {
        assignmentId_studentId: {
          assignmentId,
          studentId,
        },
      },
      update: {
        fileContent,
        fileName,
        fileLanguage,
        submissionType,
        status: AssignmentStatus.SUBMITTED,
        submittedAt: new Date(),
        gradingStatus: assignment?.autoGradingEnabled ? 'PENDING' : 'PENDING',
      },
      create: {
        assignmentId,
        studentId,
        fileContent,
        fileName,
        fileLanguage,
        submissionType,
        status: AssignmentStatus.SUBMITTED,
        submittedAt: new Date(),
      },
      include: {
        assignment: {
          select: {
            id: true,
            title: true,
            autoGradingEnabled: true,
          },
        },
      },
    });

    // Trigger auto-grading asynchronously if enabled
    if (assignment?.autoGradingEnabled) {
      // Import grading service dynamically to avoid circular deps
      const { default: gradingService } = await import('./grading.service');
      
      // Trigger async (non-blocking)
      gradingService.executeGrading(submission.id).catch((error) => {
        console.error(`Auto-grading failed for submission ${submission.id}:`, error);
      });
    }

    return submission;
  }

  /**
   * Get all submissions for an assignment
   */
  async getAssignmentSubmissions(assignmentId: string) {
    return await prisma.assignmentSubmission.findMany({
      where: { assignmentId },
      include: {
        student: {
          select: {
            id: true,
            name: true,
            username: true,
            email: true,
            avatarUrl: true,
          },
        },
      },
      orderBy: { submittedAt: 'desc' },
    });
  }

  /**
   * Get submissions for modules owned by a specific instructor.
   * Optionally filter by a single assignmentId.
   */
  async getInstructorSubmissions(instructorId?: string, assignmentId?: string) {
    return await prisma.assignmentSubmission.findMany({
      where: {
        ...(assignmentId ? { assignmentId } : {}),
        ...(instructorId
          ? {
              assignment: {
                module: {
                  course: {
                    instructorId,
                  },
                },
              },
            }
          : {}),
      },
      include: {
        student: {
          select: {
            id: true,
            name: true,
            username: true,
            email: true,
            avatarUrl: true,
          },
        },
        assignment: {
          select: {
            id: true,
            title: true,
            module: {
              select: {
                title: true,
                course: {
                  select: {
                    title: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: { submittedAt: 'desc' },
    });
  }

  /**
   * Get a single submission
   */
  async getSubmission(submissionId: string) {
    return await prisma.assignmentSubmission.findUnique({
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
        student: {
          select: {
            id: true,
            name: true,
            username: true,
            email: true,
            avatarUrl: true,
          },
        },
      },
    });
  }

  /**
   * Grade a submission
   */
  async gradeSubmission(submissionId: string, grade: number, feedback?: string) {
    return await prisma.assignmentSubmission.update({
      where: { id: submissionId },
      data: {
        grade,
        feedback,
        status: AssignmentStatus.GRADED,
        gradedAt: new Date(),
      },
      include: {
        assignment: {
          select: {
            id: true,
            title: true,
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
  }

  async getStudentSubmissions(studentId: string) {
    return await prisma.assignmentSubmission.findMany({
      where: { studentId },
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
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}

export default new AssignmentService();
