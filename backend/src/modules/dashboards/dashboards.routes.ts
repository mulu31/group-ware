import { Router, type Request, type Response } from 'express';
import { requireAuth, requireRole } from '../../middleware/auth.js';
import { sendSuccess } from '../../utils/response.js';
import {
  getAdminDashboard,
  getInstructorDashboard,
  getStudentDashboard,
} from './dashboards.service.js';

const router = Router();

router.use(requireAuth);

router.get('/student', requireRole('STUDENT'), async (req: Request, res: Response) => {
  const data = await getStudentDashboard(req.user!.id);
  return sendSuccess(res, { message: 'Student dashboard retrieved.', data });
});

router.get(
  '/instructor',
  requireRole('INSTRUCTOR', 'SYSTEM_ADMIN'),
  async (_req: Request, res: Response) => {
    const data = await getInstructorDashboard();
    return sendSuccess(res, { message: 'Instructor dashboard retrieved.', data });
  }
);

router.get('/admin', requireRole('SYSTEM_ADMIN'), async (_req: Request, res: Response) => {
  const data = await getAdminDashboard();
  return sendSuccess(res, { message: 'Admin dashboard retrieved.', data });
});

export default router;
