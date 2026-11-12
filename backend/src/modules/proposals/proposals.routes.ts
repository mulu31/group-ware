import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { getById, vote, withdraw } from './proposals.controller.js';
import { castVoteSchema, proposalIdParamSchema } from './proposals.validator.js';

const router = Router();

router.use(requireAuth);

router.get('/:id', validate({ params: proposalIdParamSchema }), getById);
router.post(
  '/:id/votes',
  validate({ params: proposalIdParamSchema, body: castVoteSchema }),
  vote
);
router.post('/:id/withdraw', validate({ params: proposalIdParamSchema }), withdraw);

export default router;
