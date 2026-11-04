import { Router } from 'express';
import { requireAuth, requireRole } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import {
  addMember,
  create,
  getById,
  list,
  removeMember,
  update,
} from './groups.controller.js';
import {
  addGroupMemberSchema,
  createGroupSchema,
  groupIdParamSchema,
  groupMemberParamsSchema,
  updateGroupSchema,
} from './groups.validator.js';

const router = Router();

router.use(requireAuth);

router.get('/', list);
router.post(
  '/',
  requireRole('INSTRUCTOR', 'SYSTEM_ADMIN'),
  validate({ body: createGroupSchema }),
  create
);
router.get('/:id', validate({ params: groupIdParamSchema }), getById);
router.patch(
  '/:id',
  requireRole('INSTRUCTOR', 'SYSTEM_ADMIN'),
  validate({ params: groupIdParamSchema, body: updateGroupSchema }),
  update
);
router.post(
  '/:id/members',
  requireRole('INSTRUCTOR', 'SYSTEM_ADMIN'),
  validate({ params: groupIdParamSchema, body: addGroupMemberSchema }),
  addMember
);
router.delete(
  '/:id/members/:userId',
  requireRole('INSTRUCTOR', 'SYSTEM_ADMIN'),
  validate({ params: groupMemberParamsSchema }),
  removeMember
);

export default router;
