import type { FastifyReply, FastifyRequest } from 'fastify';

import type { DocsQueries } from '../db/docsQueries.ts';

export function getMenu(queries: DocsQueries) {
  return (req: FastifyRequest<{ Querystring: { name?: unknown } }>, reply: FastifyReply) => {
    const { name } = req.query;
    if (typeof name !== 'string' || !name) {
      reply.code(400).send({ error: 'Name query parameter cannot be empty' });
      return;
    }

    try {
      const menu = queries.getMenu(name);
      if (menu) {
        reply.send(menu);
      } else {
        reply.code(404).send({ error: 'Menu not found' });
      }
    } catch (error) {
      req.log.error({ err: error }, 'Menu lookup failed');
      reply.code(500).send({ error: 'There was an error processing your request' });
    }
  };
}
