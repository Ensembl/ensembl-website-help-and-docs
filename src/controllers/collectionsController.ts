import type { FastifyReply, FastifyRequest } from 'fastify';

import type { DocsQueries } from '../db/docsQueries.ts';

export function getCollection(queries: DocsQueries) {
  return (req: FastifyRequest<{ Querystring: { name?: unknown } }>, reply: FastifyReply) => {
    const { name } = req.query;

    try {
      const articles = typeof name === 'string' ? queries.getCollection(name) : undefined;
      if (articles) {
        reply.send(articles);
      } else {
        reply.code(404).send({ error: 'No articles found' });
      }
    } catch (error) {
      req.log.error({ err: error }, 'Collection lookup failed');
      reply.code(500).send({ error: 'There was an error processing your request' });
    }
  };
}
