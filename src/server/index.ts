import { once } from 'node:events';
import { DatabaseSync } from 'node:sqlite';

import config from '../../config.ts';
import createApp from './app.ts';

const port = 3000;
const database = new DatabaseSync(config.databasePath, { readOnly: true });

try {
  const server = createApp(database).listen(port);
  await once(server, 'listening');
  console.log(`Listening at http://localhost:${port}`);

  server.once('close', () => database.close());
  process.once('SIGINT', () => server.close());
  process.once('SIGTERM', () => server.close());
} catch (error) {
  database.close();
  throw error;
}
