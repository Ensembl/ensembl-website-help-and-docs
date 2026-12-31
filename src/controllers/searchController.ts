import type { FastifyReply, FastifyRequest } from 'fastify';

import type { DocsQueries } from '../db/docsQueries.ts';

export function search(queries: DocsQueries) {
  return (req: FastifyRequest<{ Querystring: { query?: unknown } }>, reply: FastifyReply) => {
    const { query } = req.query;
    if (typeof query !== 'string' || !query) {
      reply.code(400).send({ error: 'Query parameter cannot be empty' });
      return;
    }

    try {
      reply.send(queries.search(query));
    } catch (error) {
      req.log.error({ err: error }, 'Article search failed');
      reply.code(404).send({ error: 'Invalid search query' });
    }
  };
}
