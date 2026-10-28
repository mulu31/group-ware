import { Router } from 'express';
import { prisma } from '../database/prisma.js';
import { sendError, sendSuccess } from '../utils/response.js';
import authRoutes from '../modules/auth/auth.routes.js';
import usersRoutes from '../modules/users/users.routes.js';
import groupsRoutes from '../modules/groups/groups.routes.js';
import projectsRoutes from '../modules/projects/projects.routes.js';
import assignmentsRoutes from '../modules/assignments/assignments.routes.js';
import proposalsRoutes from '../modules/proposals/proposals.routes.js';
import contributionsRoutes from '../modules/contributions/contributions.routes.js';
import assessmentsRoutes from '../modules/assessments/assessments.routes.js';
import policiesRoutes from '../modules/assessments/policies.routes.js';
import notificationsRoutes from '../modules/notifications/notifications.routes.js';
import dashboardsRoutes from '../modules/dashboards/dashboards.routes.js';
import reportsRoutes from '../modules/reports/reports.routes.js';
import eventsRoutes from '../events/events.routes.js';

const router = Router();

router.get('/health', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return sendSuccess(res, {
      message: 'GROUPWARE API is healthy.',
      data: {
        status: 'ok',
        database: 'connected',
        timestamp: new Date().toISOString(),
      },
    });
  } catch {
    return sendError(res, {
      statusCode: 503,
      message: 'Database connection unavailable.',
      code: 'DATABASE_UNAVAILABLE',
    });
  }
});

router.use('/auth', authRoutes);
router.use('/users', usersRoutes);
router.use('/groups', groupsRoutes);
router.use('/projects', projectsRoutes);
router.use('/assignments', assignmentsRoutes);
router.use('/proposals', proposalsRoutes);
router.use('/contributions', contributionsRoutes);
router.use('/assessments', assessmentsRoutes);
router.use('/policies', policiesRoutes);
router.use('/notifications', notificationsRoutes);
router.use('/dashboard', dashboardsRoutes);
router.use('/reports', reportsRoutes);
router.use('/events', eventsRoutes);

export default router;
