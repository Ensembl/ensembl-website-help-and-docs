import type { RequestHandler } from 'express';

import type { DocsQueries } from '../db/docsQueries.ts';

export function getArticle(queries: DocsQueries): RequestHandler {
  return (req, res) => {
    const slug = typeof req.query.slug === 'string' ? req.query.slug : undefined;
    const url = typeof req.query.url === 'string' ? req.query.url : undefined;
    const value = slug || url;
    if (!value) {
      res.status(400).json({ error: 'Url and slug parameters cannot both be empty' });
      return;
    }

    try {
      const article = queries.getArticle(slug ? 'slug' : 'url', value);
      if (!article) {
        res.status(404).json({ error: 'Article not found' });
        return;
      }

      const { slug: articleSlug, type, url: articleUrl, title, description, body, data } = article;
      const summary = { slug: articleSlug, type, url: articleUrl, title, description };
      switch (type) {
        case 'article':
          res.json({
            ...summary,
            body,
            related_articles: queries.getRelatedArticles(data?.relatedArticles ?? [])
          });
          break;
        case 'video':
          res.json({
            ...summary,
            youtube_id: data?.youtube_id,
            related_articles: queries.getRelatedArticles(data?.relatedArticles ?? [])
          });
          break;
        case 'index':
          res.json({ ...summary, items: data?.items });
          break;
        default:
          res.json(summary);
      }
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: 'There was an error processing your request' });
    }
  };
}
