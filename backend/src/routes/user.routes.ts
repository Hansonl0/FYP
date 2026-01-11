import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth';
import { UserRole, PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

router.use(authenticate);

// GET /api/users/profile - Get user profile
router.get('/profile', async (req, res) => {
  res.json({ user: req.user });
});

// PUT /api/users/profile - Update user profile
router.put('/profile', async (req, res) => {
  res.json({ message: 'Profile update endpoint' });
});

// Admin routes
// GET /api/users - List all users (admin only)
router.get('/', authorize(UserRole.ADMIN), async (req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        githubId: true,
        email: true,
        username: true,
        name: true,
        avatarUrl: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    res.json({ users });
  } catch (error) {
    next(error);
  }
});

// PUT /api/users/:userId/role - Update user role (admin only)
router.put('/:userId/role', authorize(UserRole.ADMIN), async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;

    if (!Object.values(UserRole).includes(role)) {
      return res.status(400).json({ error: 'Invalid role' });
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: { role },
      select: {
        id: true,
        email: true,
        username: true,
        name: true,
        role: true,
      },
    });

    res.json({ user, message: 'Role updated successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;
