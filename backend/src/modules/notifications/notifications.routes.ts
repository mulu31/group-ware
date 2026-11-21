import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { requireAuth } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { sendSuccess } from '../../utils/response.js';
import {
  listUserNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from './notifications.service.js';

const router = Router();
const idParamSchema = z.object({ id: z.string().uuid('Valid notification ID is required.') });

router.use(requireAuth);

router.get('/', async (req: Request, res: Response) => {
  const data = await listUserNotifications(req.user!.id);
  return sendSuccess(res, { message: 'Notifications retrieved.', data });
});

router.patch('/read-all', async (req: Request, res: Response) => {
  const data = await markAllNotificationsRead(req.user!.id);
  return sendSuccess(res, { message: 'All notifications marked as read.', data });
});

router.patch('/:id/read', validate({ params: idParamSchema }), async (req: Request, res: Response) => {
  const notification = await markNotificationRead(String(req.params.id), req.user!.id);
  return sendSuccess(res, {
    message: 'Notification marked as read.',
    data: { notification },
  });
});

export default router;
