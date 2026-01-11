import { Request, Response, NextFunction } from 'express';
import { PrismaClient, UserRole } from '@prisma/client';
import { AppError } from './errorHandler';

const prisma = new PrismaClient();

/**
 * Middleware to verify that the authenticated user owns the course
 * Admins bypass this check
 */
export const verifyCourseOwnership = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = req.user as any;
    const courseId = req.params.courseId || req.params.id;

    if (!user) {
      return next(new AppError('Unauthorized', 401));
    }

    // Admins can access any course
    if (user.role === UserRole.ADMIN) {
      return next();
    }

    // Find the course and verify ownership
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      select: { instructorId: true },
    });

    if (!course) {
      return next(new AppError('Course not found', 404));
    }

    if (course.instructorId !== user.id) {
      return next(
        new AppError('Forbidden: You do not own this course', 403)
      );
    }

    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Middleware to verify module ownership (via course)
 */
export const verifyModuleOwnership = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const user = req.user as any;
    const moduleId = req.params.moduleId || req.params.id;

    if (!user) {
      return next(new AppError('Unauthorized', 401));
    }

    // Admins can access any module
    if (user.role === UserRole.ADMIN) {
      return next();
    }

    // Find the module and its course
    const module = await prisma.module.findUnique({
      where: { id: moduleId },
      include: {
        course: {
          select: { instructorId: true },
        },
      },
    });

    if (!module) {
      return next(new AppError('Module not found', 404));
    }

    if (module.course.instructorId !== user.id) {
      return next(
        new AppError('Forbidden: You do not own this course', 403)
      );
    }

    next();
  } catch (error) {
    next(error);
  }
};
