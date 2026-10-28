import { env } from './config/env.js';
import { createApp } from './app.js';
import { startKeepAliveJob, stopKeepAliveJob } from './jobs/keepAlive.js';

const app = createApp();

const server = app.listen(env.PORT, () => {
  console.log(`GROUPWARE backend listening on port ${env.PORT} (${env.NODE_ENV})`);
  startKeepAliveJob();
});

function shutdown() {
  stopKeepAliveJob();
  server.close(() => process.exit(0));
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
