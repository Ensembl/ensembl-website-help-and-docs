import type { DatabaseSync } from 'node:sqlite';
import cors from '@fastify/cors';
import serveStatic from '@fastify/static';
import fastify, { LogController } from 'fastify';
import type { FastifyServerOptions } from 'fastify';

import config from '../../config.ts';
import { getArticle } from '../controllers/articlesController.ts';
import { getCollection } from '../controllers/collectionsController.ts';
import { getMenu } from '../controllers/menusController.ts';
import { search } from '../controllers/searchController.ts';
import { createDocsQueries } from '../db/docsQueries.ts';
import { isMonitoringRoute, registerMonitoring } from './monitoring.ts';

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
    logController: new LogController({
      disableRequestLogging: request => isMonitoringRoute(request.routeOptions.url)
    }),
    routerOptions: { caseSensitive: false, ignoreTrailingSlash: true }
  });

  app.register(cors, {
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    strictPreflight: false
  });
  registerMonitoring(app);
  app.register(serveStatic, { root: imagesPath, prefix: '/api/images/' });
  app.get('/api/article', getArticle(queries));
  app.get('/api/collection', getCollection(queries));
  app.get('/api/menus', getMenu(queries));
  app.get('/api/search', search(queries));

  app.addHook('onClose', async () => database.close());

  return app;
}
