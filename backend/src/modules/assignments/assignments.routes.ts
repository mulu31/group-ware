import { Router } from 'express';
import { requireAuth, requireRole } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { create, getById, list, update } from './assignments.controller.js';
import {
  assignmentIdParamSchema,
  createAssignmentSchema,
  updateAssignmentSchema,
} from './assignments.validator.js';
import { listByAssignment } from '../contributions/contributions.controller.js';
import { calculate, getPolicies, postPolicy } from '../assessments/assessments.controller.js';
import {
  calculateAssessmentSchema,
  createPolicySchema,
} from '../assessments/assessments.validator.js';

const router = Router();

router.use(requireAuth);

router.get('/', list);
router.post(
  '/',
  requireRole('INSTRUCTOR', 'SYSTEM_ADMIN'),
  validate({ body: createAssignmentSchema }),
  create
);
router.get('/:id', validate({ params: assignmentIdParamSchema }), getById);
router.patch(
  '/:id',
  requireRole('INSTRUCTOR', 'SYSTEM_ADMIN'),
  validate({ params: assignmentIdParamSchema, body: updateAssignmentSchema }),
  update
);
router.get('/:id/contributions', validate({ params: assignmentIdParamSchema }), listByAssignment);
router.get('/:id/policies', validate({ params: assignmentIdParamSchema }), getPolicies);
router.post(
  '/:id/policies',
  requireRole('INSTRUCTOR', 'SYSTEM_ADMIN'),
  validate({ params: assignmentIdParamSchema, body: createPolicySchema }),
  postPolicy
);
router.post(
  '/:id/assessments/calculate',
  requireRole('INSTRUCTOR', 'SYSTEM_ADMIN'),
  validate({ params: assignmentIdParamSchema, body: calculateAssessmentSchema }),
  calculate
);

export default router;
