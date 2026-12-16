import { Router, type Request, type Response } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { registerSseClient } from './sseBroker.js';

const router = Router();

router.get('/stream', requireAuth, (req: Request, res: Response) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  const userId = req.user!.id;
  const unregister = registerSseClient(userId, res);

  res.write(`event: connected\ndata: ${JSON.stringify({ userId, timestamp: new Date().toISOString() })}\n\n`);

  const heartbeat = setInterval(() => {
    res.write(':heartbeat\n\n');
  }, 25_000);

  req.on('close', () => {
    clearInterval(heartbeat);
    unregister();
    res.end();
  });
});

export default router;
