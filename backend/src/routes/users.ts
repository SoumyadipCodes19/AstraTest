import { Router } from 'express';
import { syncUser } from '../controllers/userController';
import { requireAuth } from '../middleware/auth';

const router = Router();
router.use(requireAuth);

// POST /api/users/sync — Upsert the user based on their JWT token
router.post('/sync', syncUser);

export default router;
