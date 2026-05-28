import { Router } from 'express';
import { getPaper, getPaperByAssignment } from '../controllers/paperController';
import { requireAuth } from '../middleware/auth';

const router = Router();
router.use(requireAuth);

// GET /by-assignment/:assignmentId — Get paper by assignment ID
// NOTE: This route MUST be before /:id to avoid "by-assignment" being treated as an ID
router.get('/by-assignment/:assignmentId', getPaperByAssignment);

// GET /:id — Get paper by its own ID
router.get('/:id', getPaper);

export default router;
