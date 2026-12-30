import type { DatabaseSync } from 'node:sqlite';
import cors from '@fastify/cors';
import serveStatic from '@fastify/static';
import fastify from 'fastify';
import type { FastifyServerOptions } from 'fastify';

import config from '../../config.ts';
import { getArticle } from '../controllers/articlesController.ts';
import { getCollection } from '../controllers/collectionsController.ts';
import { healthcheck } from '../controllers/healthcheckController.ts';
import { getMenu } from '../controllers/menusController.ts';
import { search } from '../controllers/searchController.ts';
import { createDocsQueries } from '../db/docsQueries.ts';

type AppOptions = {
  imagesPath?: string;
  logger?: FastifyServerOptions['logger'];
};

export default function createApp(
  database: DatabaseSync,
  { imagesPath = config.buildImagesPath, logger = false }: AppOptions = {}
) {
  const queries = createDocsQueries(database);
  const app = fastify({
    logger,
    routerOptions: { caseSensitive: false, ignoreTrailingSlash: true }
  });

  app.register(cors, {
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    strictPreflight: false
  });
  app.register(serveStatic, { root: imagesPath, prefix: '/api/images/' });
  app.get('/api/article', getArticle(queries));
  app.get('/api/collection', getCollection(queries));
  app.get('/api/menus', getMenu(queries));
  app.get('/api/search', search(queries));
  app.get('/api/healthcheck', healthcheck);

  app.addHook('onClose', async () => database.close());

  return app;
}
