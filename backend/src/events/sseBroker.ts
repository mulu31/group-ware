import type { Response } from 'express';

const clientsByUser = new Map<string, Set<Response>>();

export function registerSseClient(userId: string, res: Response): () => void {
  let set = clientsByUser.get(userId);
  if (!set) {
    set = new Set();
    clientsByUser.set(userId, set);
  }
  set.add(res);

  return () => {
    const current = clientsByUser.get(userId);
    if (!current) return;
    current.delete(res);
    if (current.size === 0) {
      clientsByUser.delete(userId);
    }
  };
}

export function emitUserEvent(userId: string, event: string, data: unknown): void {
  const set = clientsByUser.get(userId);
  if (!set || set.size === 0) return;

  const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const res of set) {
    res.write(payload);
  }
}
