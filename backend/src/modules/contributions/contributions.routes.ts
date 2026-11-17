import { Router } from 'express';
import { requireAuth, requireRole } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import {
  getById,
  listChangelog,
  listQueue,
  rejectRecord,
  validateRecord,
} from './contributions.controller.js';
import {
  contributionIdParamSchema,
  rejectContributionSchema,
  validateContributionSchema,
} from './contributions.validator.js';

const router = Router();

router.use(requireAuth);

router.get('/queue', requireRole('INSTRUCTOR', 'SYSTEM_ADMIN'), listQueue);
router.get('/changelog', requireRole('INSTRUCTOR', 'SYSTEM_ADMIN'), listChangelog);
router.get('/:id', validate({ params: contributionIdParamSchema }), getById);
router.post(
  '/:id/validate',
  requireRole('INSTRUCTOR', 'SYSTEM_ADMIN'),
  validate({ params: contributionIdParamSchema, body: validateContributionSchema }),
  validateRecord
);
router.post(
  '/:id/reject',
  requireRole('INSTRUCTOR', 'SYSTEM_ADMIN'),
  validate({ params: contributionIdParamSchema, body: rejectContributionSchema }),
  rejectRecord
);

export default router;
