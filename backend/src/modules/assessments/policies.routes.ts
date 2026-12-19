import { Router } from 'express';
import { requireAuth, requireRole } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { patchPolicy } from './assessments.controller.js';
import { policyIdParamSchema, updatePolicySchema } from './assessments.validator.js';

const router = Router();

router.use(requireAuth);

router.patch(
  '/:id',
  requireRole('INSTRUCTOR', 'SYSTEM_ADMIN'),
  validate({ params: policyIdParamSchema, body: updatePolicySchema }),
  patchPolicy
);

export default router;
