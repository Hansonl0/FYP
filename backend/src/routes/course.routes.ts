import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth';
import { UserRole, PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

// All routes require authentication
router.use(authenticate);

// GET /api/courses - List all courses
router.get('/', async (req, res, next) => {
  try {
    const user = req.user as any;
    
    // Students see only published courses
    // Instructors see published courses + their own unpublished courses
    // Admins see all courses
    let whereClause: any = {};
    
    if (user.role === 'STUDENT') {
      whereClause = { published: true };
    } else if (user.role === 'INSTRUCTOR') {
      whereClause = {
        OR: [
          { published: true },
          { instructorId: user.id },
        ],
      };
    }
    // Admins see all courses (no where clause)
    
    const courses = await prisma.course.findMany({
      where: whereClause,
      include: {
        instructor: {
          select: {
            id: true,
            name: true,
            username: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ courses });
  } catch (error) {
    next(error);
  }
});

// POST /api/courses - Create a new course (instructors/admins only)
router.post('/', authorize(UserRole.INSTRUCTOR, UserRole.ADMIN), async (req, res, next) => {
  try {
    const user = req.user as any;
    const { title, description, published } = req.body;

    if (!title || !description) {
      return res.status(400).json({ error: 'Title and description are required' });
    }

    const course = await prisma.course.create({
      data: {
        title,
        description,
        published: published || false,
        instructorId: user.id,
      },
      include: {
        instructor: {
          select: {
            id: true,
            name: true,
            username: true,
          },
        },
      },
    });

    res.status(201).json({ course, message: 'Course created successfully' });
  } catch (error) {
    next(error);
  }
});

// GET /api/courses/:id - Get course details
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const course = await prisma.course.findUnique({
      where: { id },
      include: {
        instructor: {
          select: {
            id: true,
            name: true,
            username: true,
          },
        },
      },
    });

    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    res.json({ course });
  } catch (error) {
    next(error);
  }
});

// PUT /api/courses/:id - Update course (instructors/admins only)
router.put('/:id', authorize(UserRole.INSTRUCTOR, UserRole.ADMIN), async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = req.user as any;
    const { title, description, published } = req.body;

    // Check if course exists and user has permission
    const existingCourse = await prisma.course.findUnique({ where: { id } });
    if (!existingCourse) {
      return res.status(404).json({ error: 'Course not found' });
    }

    // Only course instructor or admin can update
    if (user.role !== UserRole.ADMIN && existingCourse.instructorId !== user.id) {
      return res.status(403).json({ error: 'You do not have permission to update this course' });
    }

    const course = await prisma.course.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(description && { description }),
        ...(published !== undefined && { published }),
      },
      include: {
        instructor: {
          select: {
            id: true,
            name: true,
            username: true,
          },
        },
      },
    });

    res.json({ course, message: 'Course updated successfully' });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/courses/:id - Delete course (instructors/admins only)
router.delete('/:id', authorize(UserRole.INSTRUCTOR, UserRole.ADMIN), async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = req.user as any;

    // Check if course exists and user has permission
    const existingCourse = await prisma.course.findUnique({ where: { id } });
    if (!existingCourse) {
      return res.status(404).json({ error: 'Course not found' });
    }

    // Only course instructor or admin can delete
    if (user.role !== UserRole.ADMIN && existingCourse.instructorId !== user.id) {
      return res.status(403).json({ error: 'You do not have permission to delete this course' });
    }

    await prisma.course.delete({ where: { id } });

    res.json({ message: 'Course deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;
