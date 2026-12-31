import { DatabaseSync } from 'node:sqlite';

import config from '../../config.ts';
import createApp from './app.ts';

const database = new DatabaseSync(config.databasePath, { readOnly: true });
let app: ReturnType<typeof createApp>;

try {
  app = createApp(database, {
    logger: {
      level: process.env.LOG_LEVEL ?? 'info',
      serializers: {
        req: (request) => ({ method: request.method, route: request.routeOptions?.url })
      }
    }
  });
} catch (error) {
  database.close();
  throw error;
}

let closing = false;
const shutdown = async (signal: NodeJS.Signals) => {
  if (closing) {
    return;
  }
  closing = true;

  app.log.info({ signal }, 'Shutting down');
  try {
    await app.close();
  } catch (error) {
    app.log.error({ err: error }, 'Server shutdown failed');
    process.exitCode = 1;
  }
};

try {
  const host = process.env.NODE_ENV === 'production' ? '0.0.0.0' : undefined;
  await app.listen({ port: 3000, host });
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
} catch (error) {
  app.log.error({ err: error }, 'Server failed to listen');
  await app.close();
  process.exitCode = 1;
}
