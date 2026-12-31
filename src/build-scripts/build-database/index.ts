import type { DatabaseSync } from 'node:sqlite';

import prepareDatabase from '../../db/prepareDatabase.ts';
import buildIndex from '../build-index/index.ts';
import addArticles from './addArticles.ts';
import addMenus from './addMenus.ts';
import buildMenus from './buildMenus.ts';
import readSourceFiles from './readSourceFiles.ts';
import { setInternalLinks } from './set-internal-links/index.ts';

export default async function buildDatabase(database: DatabaseSync): Promise<void> {
  const menus = await buildMenus();
  const files = await readSourceFiles(menus);

  database.exec('BEGIN');
  try {
    prepareDatabase(database);
    addArticles(database, files);
    addMenus(database, menus);
    await setInternalLinks(database);
    buildIndex(database);
    database.exec('COMMIT');
  } catch (error) {
    database.exec('ROLLBACK');
    throw error;
  }
}
