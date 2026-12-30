import { DatabaseSync } from 'node:sqlite';

import config from '../../config.ts';
import createApp from './app.ts';

const database = new DatabaseSync(config.databasePath, { readOnly: true });
let app: ReturnType<typeof createApp>;

try {
  app = createApp(database);
} catch (error) {
  database.close();
  throw error;
}

try {
  const host = process.env.NODE_ENV === 'production' ? '0.0.0.0' : undefined;
  const address = await app.listen({ port: 3000, host });
  console.log(`Listening at ${address}`);
} catch (error) {
  await app.close();
  throw error;
}

let closing = false;
const shutdown = async () => {
  if (closing) {
    return;
  }
  closing = true;

  try {
    await app.close();
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
  }
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
