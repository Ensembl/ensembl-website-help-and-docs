import type { RequestHandler } from 'express';

import type { DocsQueries } from '../db/docsQueries.ts';

export function getMenu(queries: DocsQueries): RequestHandler {
  return (req, res) => {
    const { name } = req.query;
    if (typeof name !== 'string' || !name) {
      res.status(400).json({ error: 'Name query parameter cannot be empty' });
      return;
    }

    try {
      const menu = queries.getMenu(name);
      if (menu) {
        res.json(menu);
      } else {
        res.status(404).json({ error: 'Menu not found' });
      }
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'There was an error processing your request' });
    }
  };
}
