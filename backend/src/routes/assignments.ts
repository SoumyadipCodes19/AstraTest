import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import {
  createAssignment,
  getAssignments,
  getAssignment,
  regenerateAssignment,
  deleteAssignment,
} from '../controllers/assignmentController';
import { requireAuth } from '../middleware/auth';

const router = Router();
router.use(requireAuth);

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    const uploadDir = path.resolve(__dirname, '../../uploads');
    cb(null, uploadDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    const uniqueName = `${uuidv4()}${ext}`;
    cb(null, uniqueName);
  },
});

const fileFilter = (
  _req: Express.Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
) => {
  const allowedMimes = [
    'application/pdf',
    'text/plain',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ];
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only PDF, TXT, DOC, and DOCX files are allowed'));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB max
  },
});

// POST / — Create a new assignment (with optional file upload)
router.post('/', upload.single('file'), createAssignment);

// GET / — List all assignments
router.get('/', getAssignments);

// GET /:id — Get single assignment
router.get('/:id', getAssignment);

// POST /:id/regenerate — Re-trigger paper generation
router.post('/:id/regenerate', regenerateAssignment);

// DELETE /:id — Delete assignment
router.delete('/:id', deleteAssignment);

export default router;
