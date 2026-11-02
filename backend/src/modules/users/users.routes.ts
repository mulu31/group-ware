import { Router } from 'express';
import { requireAuth, requireRole } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import {
  batchCreate,
  create,
  getById,
  list,
  remove,
  resetPassword,
  update,
} from './users.controller.js';
import {
  batchCreateUsersSchema,
  createUserSchema,
  listUsersQuerySchema,
  updateUserSchema,
  userIdParamSchema,
} from './users.validator.js';
import { listByUser } from '../contributions/contributions.controller.js';

const router = Router();

router.use(requireAuth);

router.get(
  '/',
  requireRole('SYSTEM_ADMIN', 'INSTRUCTOR'),
  validate({ query: listUsersQuerySchema }),
  list
);
router.post('/', requireRole('SYSTEM_ADMIN'), validate({ body: createUserSchema }), create);
router.post(
  '/batch',
  requireRole('SYSTEM_ADMIN'),
  validate({ body: batchCreateUsersSchema }),
  batchCreate
);
router.get(
  '/:id',
  requireRole('SYSTEM_ADMIN'),
  validate({ params: userIdParamSchema }),
  getById
);
router.patch(
  '/:id',
  requireRole('SYSTEM_ADMIN'),
  validate({ params: userIdParamSchema, body: updateUserSchema }),
  update
);
router.delete(
  '/:id',
  requireRole('SYSTEM_ADMIN'),
  validate({ params: userIdParamSchema }),
  remove
);
router.post(
  '/:id/reset-password',
  requireRole('SYSTEM_ADMIN'),
  validate({ params: userIdParamSchema }),
  resetPassword
);
router.get('/:id/contributions', validate({ params: userIdParamSchema }), listByUser);

export default router;
