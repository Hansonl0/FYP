import { Router } from 'express';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

// GET /api/codespaces - List user's codespaces
router.get('/', async (req, res) => {
  res.json({ codespaces: [] });
});

// POST /api/codespaces - Create a new codespace
router.post('/', async (req, res) => {
  res.json({ message: 'Codespace creation endpoint' });
});

export default router;
