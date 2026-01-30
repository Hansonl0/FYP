import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class EnrollmentService {
  /**
   * Assign students to a course
   */
  async assignStudents(courseId: string, studentIds: string[]) {
    const results = {
      enrolled: [] as any[],
      alreadyEnrolled: [] as string[],
      errors: [] as any[],
    };

    for (const studentId of studentIds) {
      try {
        // Check if student exists
        const student = await prisma.user.findUnique({
          where: { id: studentId },
          select: { id: true, name: true, username: true, role: true },
        });

        if (!student) {
          results.errors.push({
            studentId,
            error: 'Student not found',
          });
          continue;
        }

        // Enforce business rule: a student may be enrolled in at most ONE course.
        // If they are already enrolled in a different course, skip with an error.
        const anyEnrollment = await prisma.courseEnrollment.findFirst({
          where: { studentId },
          select: { id: true, courseId: true },
        });

        if (anyEnrollment && anyEnrollment.courseId !== courseId) {
          results.errors.push({
            studentId,
            error: 'Student is already enrolled in another course',
          });
          continue;
        }

        // Check if student is already enrolled in this course
        const existingEnrollment = await prisma.courseEnrollment.findUnique({
          where: {
            courseId_studentId: {
              courseId,
              studentId,
            },
          },
        });

        if (existingEnrollment) {
          results.alreadyEnrolled.push(studentId);
          continue;
        }

        // Create enrollment
        const enrollment = await prisma.courseEnrollment.create({
          data: {
            courseId,
            studentId,
          },
          include: {
            student: {
              select: {
                id: true,
                name: true,
                username: true,
                email: true,
              },
            },
          },
        });

        results.enrolled.push({
          studentId: enrollment.studentId,
          studentName: enrollment.student.name,
          studentUsername: enrollment.student.username,
          enrolledAt: enrollment.enrolledAt,
        });
      } catch (error: any) {
        results.errors.push({
          studentId,
          error: error.message || 'Unknown error',
        });
      }
    }

    return results;
  }

  /**
   * Remove a student from a course
   */
  async removeStudent(courseId: string, studentId: string) {
    const enrollment = await prisma.courseEnrollment.findUnique({
      where: {
        courseId_studentId: {
          courseId,
          studentId,
        },
      },
    });

    if (!enrollment) {
      throw new Error('Enrollment not found');
    }

    await prisma.courseEnrollment.delete({
      where: {
        id: enrollment.id,
      },
    });

    return { success: true, message: 'Student removed from course' };
  }

  /**
   * Get all students enrolled in a course
   */
  async getEnrolledStudents(courseId: string) {
    const enrollments = await prisma.courseEnrollment.findMany({
      where: { courseId },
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
      orderBy: { enrolledAt: 'desc' },
    });

    const students = enrollments.map((enrollment) => ({
      id: enrollment.student.id,
      name: enrollment.student.name,
      username: enrollment.student.username,
      email: enrollment.student.email,
      avatarUrl: enrollment.student.avatarUrl,
      enrolledAt: enrollment.enrolledAt,
    }));

    return {
      students,
      totalStudents: students.length,
    };
  }

  /**
   * Get students not enrolled in a specific course
   */
  async getUnassignedStudents(courseId: string) {
    // Get all enrolled student IDs
    const enrollments = await prisma.courseEnrollment.findMany({
      where: { courseId },
      select: { studentId: true },
    });

    const enrolledStudentIds = enrollments.map((e) => e.studentId);

    // Get all students NOT in the enrolled list
    const students = await prisma.user.findMany({
      where: {
        role: 'STUDENT',
        id: {
          notIn: enrolledStudentIds,
        },
      },
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        avatarUrl: true,
      },
      orderBy: { name: 'asc' },
    });

    return { students };
  }

  /**
   * Get all students (for instructor to select from)
   */
  async getAllStudents() {
    const students = await prisma.user.findMany({
      where: { role: 'STUDENT' },
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        avatarUrl: true,
        _count: {
          select: {
            enrollments: true,
          },
        },
      },
      orderBy: { name: 'asc' },
    });

    return {
      students: students.map((student) => ({
        ...student,
        enrolledCoursesCount: student._count.enrollments,
      })),
    };
  }

  /**
   * Get courses assigned to a student
   */
  async getStudentCourses(studentId: string) {
    const enrollments = await prisma.courseEnrollment.findMany({
      where: { studentId },
      include: {
        course: {
          include: {
            instructor: {
              select: {
                name: true,
                username: true,
                email: true,
                avatarUrl: true,
              },
            },
            _count: {
              select: {
                modules: true,
              },
            },
          },
        },
      },
      orderBy: { enrolledAt: 'desc' },
    });

    const courses = enrollments.map((enrollment) => ({
      id: enrollment.course.id,
      title: enrollment.course.title,
      description: enrollment.course.description,
      instructor: enrollment.course.instructor,
      enrolledAt: enrollment.enrolledAt,
      totalModules: enrollment.course._count.modules,
    }));

    return { courses };
  }
}

export default new EnrollmentService();
