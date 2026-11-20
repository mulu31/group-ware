import { Router } from 'express';
import { requireAuth, requireRole } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import {
  getById,
  list,
  publish,
  reassess,
  snapshots,
} from './assessments.controller.js';
import { assessmentIdParamSchema, reassessSchema } from './assessments.validator.js';

const router = Router();

router.use(requireAuth);

router.get('/', list);
router.get('/:id', validate({ params: assessmentIdParamSchema }), getById);
router.get('/:id/results', validate({ params: assessmentIdParamSchema }), getById);
router.post(
  '/:id/publish',
  requireRole('INSTRUCTOR', 'SYSTEM_ADMIN'),
  validate({ params: assessmentIdParamSchema }),
  publish
);
router.post(
  '/:id/reassess',
  requireRole('INSTRUCTOR', 'SYSTEM_ADMIN'),
  validate({ params: assessmentIdParamSchema, body: reassessSchema }),
  reassess
);
router.get('/:id/snapshots', validate({ params: assessmentIdParamSchema }), snapshots);

export default router;
