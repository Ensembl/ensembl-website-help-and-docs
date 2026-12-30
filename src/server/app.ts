import type { DatabaseSync } from 'node:sqlite';
import cors from 'cors';
import express from 'express';

import config from '../../config.ts';
import { getArticle } from '../controllers/articlesController.ts';
import { getCollection } from '../controllers/collectionsController.ts';
import { healthcheck } from '../controllers/healthcheckController.ts';
import { getMenu } from '../controllers/menusController.ts';
import { search } from '../controllers/searchController.ts';
import { createDocsQueries } from '../db/docsQueries.ts';

export default function createApp(database: DatabaseSync) {
  const queries = createDocsQueries(database);
  const app = express();

  app.use(cors());
  app.disable('x-powered-by');
  app.use('/api/images', express.static(config.buildImagesPath));
  app.use('/api/article', getArticle(queries));
  app.use('/api/collection', getCollection(queries));
  app.use('/api/menus', getMenu(queries));
  app.use('/api/search', search(queries));
  app.use('/api/healthcheck', healthcheck);

  return app;
}
