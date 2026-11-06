import { Router } from 'express';
import { requireAuth, requireRole } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { create, getById, list, update, versions } from './projects.controller.js';
import {
  createProjectSchema,
  projectIdParamSchema,
  updateProjectSchema,
} from './projects.validator.js';
import {
  createForProject,
  listByProject,
} from '../proposals/proposals.controller.js';
import { createProposalSchema } from '../proposals/proposals.validator.js';

const router = Router();

router.use(requireAuth);

router.get('/', list);
router.post(
  '/',
  requireRole('INSTRUCTOR', 'SYSTEM_ADMIN'),
  validate({ body: createProjectSchema }),
  create
);
router.get('/:id', validate({ params: projectIdParamSchema }), getById);
router.patch(
  '/:id',
  requireRole('INSTRUCTOR', 'SYSTEM_ADMIN'),
  validate({ params: projectIdParamSchema, body: updateProjectSchema }),
  update
);
router.get('/:id/versions', validate({ params: projectIdParamSchema }), versions);
router.get('/:id/proposals', validate({ params: projectIdParamSchema }), listByProject);
router.post(
  '/:id/proposals',
  validate({ params: projectIdParamSchema, body: createProposalSchema }),
  createForProject
);

export default router;
