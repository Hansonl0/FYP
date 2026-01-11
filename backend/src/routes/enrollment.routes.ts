import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth';
import { verifyCourseOwnership } from '../middleware/courseOwnership';
import enrollmentService from '../services/enrollment.service';
import { UserRole } from '@prisma/client';

const router = Router();

// All routes require authentication
router.use(authenticate);

/**
 * GET /api/students - Get all students (for enrollment selection)
 * Accessible by instructors and admins
 */
router.get(
  '/students',
  authorize(UserRole.INSTRUCTOR, UserRole.ADMIN),
  async (req, res, next) => {
    try {
      const result = await enrollmentService.getAllStudents();
      res.json(result);
    } catch (error) {
      next(error);
    }
  }
);

/**
 * GET /api/students/me/courses - Get current student's assigned courses
 * Accessible by any authenticated user
 */
router.get('/students/me/courses', async (req, res, next) => {
  try {
    const user = req.user as any;
    const result = await enrollmentService.getStudentCourses(user.id);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/students/unassigned/:courseId - Get students not enrolled in a course
 * Accessible by instructors (own courses) and admins
 */
router.get(
  '/students/unassigned/:courseId',
  authorize(UserRole.INSTRUCTOR, UserRole.ADMIN),
  verifyCourseOwnership,
  async (req, res, next) => {
    try {
      const { courseId } = req.params;
      const result = await enrollmentService.getUnassignedStudents(courseId);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }
);

/**
 * GET /api/courses/:courseId/students - Get enrolled students in a course
 * Accessible by instructors (own courses) and admins
 */
router.get(
  '/courses/:courseId/students',
  authorize(UserRole.INSTRUCTOR, UserRole.ADMIN),
  verifyCourseOwnership,
  async (req, res, next) => {
    try {
      const { courseId } = req.params;
      const result = await enrollmentService.getEnrolledStudents(courseId);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }
);

/**
 * POST /api/courses/:courseId/students - Assign student(s) to a course
 * Accessible by instructors (own courses) and admins
 */
router.post(
  '/courses/:courseId/students',
  authorize(UserRole.INSTRUCTOR, UserRole.ADMIN),
  verifyCourseOwnership,
  async (req, res, next) => {
    try {
      const { courseId } = req.params;
      const { studentIds } = req.body;

      if (!studentIds || !Array.isArray(studentIds) || studentIds.length === 0) {
        return res.status(400).json({
          error: 'studentIds must be a non-empty array',
        });
      }

      const result = await enrollmentService.assignStudents(courseId, studentIds);
      res.json({
        success: true,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * DELETE /api/courses/:courseId/students/:studentId - Remove student from course
 * Accessible by instructors (own courses) and admins
 */
router.delete(
  '/courses/:courseId/students/:studentId',
  authorize(UserRole.INSTRUCTOR, UserRole.ADMIN),
  verifyCourseOwnership,
  async (req, res, next) => {
    try {
      const { courseId, studentId } = req.params;
      const result = await enrollmentService.removeStudent(courseId, studentId);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }
);

export default router;
