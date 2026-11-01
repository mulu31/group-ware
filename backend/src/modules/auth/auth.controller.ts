import type { Request, Response } from 'express';
import { env } from '../../config/env.js';
import { SESSION_COOKIE_NAME } from '../../middleware/auth.js';
import { sendSuccess } from '../../utils/response.js';
import {
  changeUserPassword,
  createSecurityHint,
  deleteSecurityHint,
  getCurrentUserProfile,
  getSecurityQuestionForReset,
  listSecurityHints,
  loginUser,
  logoutSession,
  resetPasswordWithSecurityAnswer,
  setSecurityQuestion,
  updateSecurityHint,
} from './auth.service.js';

export async function login(req: Request, res: Response): Promise<Response> {
  const { email, password } = req.body as { email: string; password: string };
  const result = await loginUser({
    email,
    password,
    userAgent: req.get('user-agent'),
    ipAddress: req.ip,
  });

  res.cookie(SESSION_COOKIE_NAME, result.sessionToken, {
    httpOnly: true,
    sameSite: env.NODE_ENV === 'production' ? 'none' : 'lax',
    secure: env.NODE_ENV === 'production',
    expires: result.expiresAt,
    path: '/',
  });

  return sendSuccess(res, {
    message: 'Login successful.',
    data: { user: result.user },
  });
}

export async function logout(req: Request, res: Response): Promise<Response> {
  if (req.sessionId && req.user) {
    await logoutSession(req.sessionId, req.user.id);
  }

  res.clearCookie(SESSION_COOKIE_NAME, {
    httpOnly: true,
    sameSite: env.NODE_ENV === 'production' ? 'none' : 'lax',
    secure: env.NODE_ENV === 'production',
    path: '/',
  });

  return sendSuccess(res, { message: 'Logged out successfully.' });
}

export async function me(req: Request, res: Response): Promise<Response> {
  const user = await getCurrentUserProfile(req.user!.id);
  return sendSuccess(res, {
    message: 'Authenticated user retrieved.',
    data: { user },
  });
}

export async function changePassword(req: Request, res: Response): Promise<Response> {
  const { currentPassword, newPassword } = req.body as {
    currentPassword: string;
    newPassword: string;
  };

  await changeUserPassword({
    userId: req.user!.id,
    currentSessionId: req.sessionId!,
    currentPassword,
    newPassword,
  });

  return sendSuccess(res, { message: 'Password updated successfully.' });
}

export async function updateSecurityQuestionHandler(
  req: Request,
  res: Response
): Promise<Response> {
  const { currentPassword, securityQuestion, securityAnswer } = req.body as {
    currentPassword: string;
    securityQuestion: string;
    securityAnswer: string;
  };

  await setSecurityQuestion({
    userId: req.user!.id,
    currentPassword,
    securityQuestion,
    securityAnswer,
  });

  return sendSuccess(res, { message: 'Security question updated successfully.' });
}

export async function forgotQuestion(req: Request, res: Response): Promise<Response> {
  const { email } = req.body as { email: string };
  const result = await getSecurityQuestionForReset(email);
  return sendSuccess(res, {
    message: 'Security question retrieved.',
    data: result,
  });
}

export async function forgotReset(req: Request, res: Response): Promise<Response> {
  const { email, hintId, securityAnswer, newPassword } = req.body as {
    email: string;
    hintId?: string;
    securityAnswer: string;
    newPassword: string;
  };

  await resetPasswordWithSecurityAnswer({ email, hintId, securityAnswer, newPassword });
  return sendSuccess(res, { message: 'Password reset successfully. You can now sign in.' });
}

export async function getHints(req: Request, res: Response): Promise<Response> {
  const hints = await listSecurityHints(req.user!.id);
  return sendSuccess(res, {
    message: 'Security hints retrieved.',
    data: { hints },
  });
}

export async function addHint(req: Request, res: Response): Promise<Response> {
  const { question, answer, currentPassword } = req.body as {
    question: string;
    answer: string;
    currentPassword: string;
  };
  const hint = await createSecurityHint({
    userId: req.user!.id,
    currentPassword,
    question,
    answer,
  });
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Security hint added.',
    data: { hint },
  });
}

export async function editHint(req: Request, res: Response): Promise<Response> {
  const { question, answer, currentPassword } = req.body as {
    question: string;
    answer?: string;
    currentPassword: string;
  };
  const hint = await updateSecurityHint({
    userId: req.user!.id,
    hintId: String(req.params.id),
    currentPassword,
    question,
    answer,
  });
  return sendSuccess(res, {
    message: 'Security hint updated.',
    data: { hint },
  });
}

export async function removeHint(req: Request, res: Response): Promise<Response> {
  const { currentPassword } = req.body as { currentPassword: string };
  await deleteSecurityHint({
    userId: req.user!.id,
    hintId: String(req.params.id),
    currentPassword,
  });
  return sendSuccess(res, { message: 'Security hint removed.' });
}
