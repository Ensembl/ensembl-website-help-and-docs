import { mkdirSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';

import config from '../../config.ts';
import buildDatabase from './build-database/index.ts';
import copyAssets from './copy-assets/index.ts';

try {
  mkdirSync(config.buildPath, { recursive: true });

  const database = new DatabaseSync(config.databasePath);
  try {
    await buildDatabase(database);
  } finally {
    database.close();
  }

  await copyAssets();
  console.log('Documentation database generated successfully');
} catch (error) {
  console.error('Error building the documentation', error);
  process.exitCode = 1;
}
