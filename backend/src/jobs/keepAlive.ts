import { env } from '../config/env.js';

let timer: NodeJS.Timeout | null = null;

function resolveKeepAliveUrl(): string {
  if (env.KEEP_ALIVE_URL) return env.KEEP_ALIVE_URL;
  const renderUrl = process.env.RENDER_EXTERNAL_URL;
  if (renderUrl) {
    return `${renderUrl.replace(/\/$/, '')}/api/v1/health`;
  }
  return `http://127.0.0.1:${env.PORT}/api/v1/health`;
}

async function pingHealth(url: string): Promise<void> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4000);
  try {
    await fetch(url, { method: 'GET', signal: controller.signal });
  } catch {
    // Non-fatal: keep-alive ping failures should never crash the server
  } finally {
    clearTimeout(timeout);
  }
}

export function startKeepAliveJob(): void {
  if (env.NODE_ENV === 'test' || timer) return;

  const targetUrl = resolveKeepAliveUrl();
  const intervalMs = env.KEEP_ALIVE_INTERVAL_MS;

  timer = setInterval(() => {
    void pingHealth(targetUrl);
  }, intervalMs);

  // Do not prevent Node.js from exiting cleanly during shutdown
  timer.unref();
  console.log(`Keep-alive job scheduled every ${intervalMs}ms -> ${targetUrl}`);
}

export function stopKeepAliveJob(): void {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
}
