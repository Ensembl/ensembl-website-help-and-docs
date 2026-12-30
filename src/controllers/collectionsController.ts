import type { RequestHandler } from 'express';

import type { DocsQueries } from '../db/docsQueries.ts';

export function getCollection(queries: DocsQueries): RequestHandler {
  return (req, res) => {
    const { name } = req.query;

    try {
      const articles = typeof name === 'string' ? queries.getCollection(name) : undefined;
      if (articles) {
        res.json(articles);
      } else {
        res.status(404).json({ error: 'No articles found' });
      }
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'There was an error processing your request' });
    }
  };
}
