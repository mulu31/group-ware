import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { requireAuth } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import {
  addHint,
  changePassword,
  editHint,
  forgotQuestion,
  forgotReset,
  getHints,
  login,
  logout,
  me,
  removeHint,
  updateSecurityQuestionHandler,
} from './auth.controller.js';
import {
  changePasswordSchema,
  createHintSchema,
  deleteHintSchema,
  forgotQuestionSchema,
  forgotResetSchema,
  hintIdParamSchema,
  loginSchema,
  setSecurityQuestionSchema,
  updateHintSchema,
} from './auth.validator.js';

const router = Router();

const authMinuteLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: process.env.NODE_ENV === 'test' ? 100 : 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please wait 1 minute before retrying.',
    error: { code: 'RATE_LIMITED' },
  },
});

const authHourLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: process.env.NODE_ENV === 'test' ? 300 : 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Hourly authentication limit reached (15 per hour). Please try again later.',
    error: { code: 'RATE_LIMITED' },
  },
});

router.post('/login', authMinuteLimiter, authHourLimiter, validate({ body: loginSchema }), login);
router.post('/logout', requireAuth, logout);
router.get('/me', requireAuth, me);
router.patch(
  '/password',
  requireAuth,
  authMinuteLimiter,
  authHourLimiter,
  validate({ body: changePasswordSchema }),
  changePassword
);
router.patch(
  '/security-question',
  requireAuth,
  authMinuteLimiter,
  authHourLimiter,
  validate({ body: setSecurityQuestionSchema }),
  updateSecurityQuestionHandler
);
router.post(
  '/forgot-password/question',
  authMinuteLimiter,
  authHourLimiter,
  validate({ body: forgotQuestionSchema }),
  forgotQuestion
);
router.post(
  '/forgot-password/reset',
  authMinuteLimiter,
  authHourLimiter,
  validate({ body: forgotResetSchema }),
  forgotReset
);

router.get('/security-hints', requireAuth, getHints);
router.post(
  '/security-hints',
  requireAuth,
  authMinuteLimiter,
  authHourLimiter,
  validate({ body: createHintSchema }),
  addHint
);
router.patch(
  '/security-hints/:id',
  requireAuth,
  authMinuteLimiter,
  authHourLimiter,
  validate({ params: hintIdParamSchema, body: updateHintSchema }),
  editHint
);
router.delete(
  '/security-hints/:id',
  requireAuth,
  authMinuteLimiter,
  authHourLimiter,
  validate({ params: hintIdParamSchema, body: deleteHintSchema }),
  removeHint
);

export default router;
