import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth';
import { UserRole, PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

// Super admin accounts have elevated privileges over regular admins.
// They are the only ones allowed to promote/demote ADMIN users.
// Keep this list in sync with backend/prisma/seed.ts ROLE_ASSIGNMENTS.admins.
const SUPER_ADMINS: string[] = [
  'Hansonl0', // GitHub username or email of the primary super admin
];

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
    const { role } = req.body as { role: UserRole };

    if (!Object.values(UserRole).includes(role)) {
      return res.status(400).json({ error: 'Invalid role' });
    }

    // Enforce super admin rules:
    // - Only super admins can change the role of an ADMIN user
    // - Only super admins can assign the ADMIN role
    const currentUser = req.user as any;
    const isSuperAdmin =
      !!currentUser &&
      (SUPER_ADMINS.includes(currentUser.username) ||
        (currentUser.email && SUPER_ADMINS.includes(currentUser.email)));

    const targetUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { role: true },
    });

    if (!targetUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    const targetIsAdmin = targetUser.role === UserRole.ADMIN;
    const assigningAdminRole = role === UserRole.ADMIN;

    if (!isSuperAdmin && (targetIsAdmin || assigningAdminRole)) {
      return res.status(403).json({
        error:
          'Only super admins can assign or remove ADMIN role. Please contact a super admin.',
      });
    }

    // Prevent super admins from accidentally removing their own admin status
    if (
      isSuperAdmin &&
      currentUser.id === userId &&
      role !== UserRole.ADMIN
    ) {
      return res.status(400).json({
        error: 'Super admins cannot change their own role to avoid locking out all admins.',
      });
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
