import type { RequestHandler } from 'express';

import type { DocsQueries } from '../db/docsQueries.ts';

export function search(queries: DocsQueries): RequestHandler {
  return (req, res) => {
    const { query } = req.query;
    if (typeof query !== 'string' || !query) {
      res.status(400).json({ error: 'Query parameter cannot be empty' });
      return;
    }

    try {
      res.json(queries.search(query));
    } catch (error) {
      console.error(error);
      res.status(404).json({ error: 'Invalid search query' });
    }
  };
}
