import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class CourseService {
  async createCourse(data: {
    title: string;
    description: string;
    instructorId: string;
  }) {
    return await prisma.course.create({
      data,
      include: {
        instructor: true,
      },
    });
  }

  async getCourse(id: string) {
    return await prisma.course.findUnique({
      where: { id },
      include: {
        instructor: true,
        modules: {
          include: {
            lessons: true,
            assignments: true,
          },
          orderBy: { order: 'asc' },
        },
        enrollments: {
          include: {
            student: true,
          },
        },
      },
    });
  }

  async listCourses(filters?: { instructorId?: string; published?: boolean }) {
    return await prisma.course.findMany({
      where: filters,
      include: {
        instructor: true,
        _count: {
          select: {
            enrollments: true,
            modules: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateCourse(id: string, data: Partial<{ title: string; description: string; published: boolean }>) {
    return await prisma.course.update({
      where: { id },
      data,
    });
  }

  async deleteCourse(id: string) {
    return await prisma.course.delete({ where: { id } });
  }

  async enrollStudent(courseId: string, studentId: string) {
    return await prisma.courseEnrollment.create({
      data: {
        courseId,
        studentId,
      },
    });
  }

  async unenrollStudent(courseId: string, studentId: string) {
    return await prisma.courseEnrollment.delete({
      where: {
        courseId_studentId: {
          courseId,
          studentId,
        },
      },
    });
  }

  async getStudentCourses(studentId: string) {
    return await prisma.courseEnrollment.findMany({
      where: { studentId },
      include: {
        course: {
          include: {
            instructor: true,
            _count: {
              select: { modules: true },
            },
          },
        },
      },
    });
  }
}

export default new CourseService();
