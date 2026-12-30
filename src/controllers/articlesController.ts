import type { FastifyReply, FastifyRequest } from 'fastify';

import type { DocsQueries } from '../db/docsQueries.ts';

export function getArticle(queries: DocsQueries) {
  return (req: FastifyRequest<{ Querystring: { slug?: unknown; url?: unknown } }>, reply: FastifyReply) => {
    const slug = typeof req.query.slug === 'string' ? req.query.slug : undefined;
    const url = typeof req.query.url === 'string' ? req.query.url : undefined;
    const value = slug || url;
    if (!value) {
      reply.code(400).send({ error: 'Url and slug parameters cannot both be empty' });
      return;
    }

    try {
      const article = queries.getArticle(slug ? 'slug' : 'url', value);
      if (!article) {
        reply.code(404).send({ error: 'Article not found' });
        return;
      }

      const { slug: articleSlug, type, url: articleUrl, title, description, body, data } = article;
      const summary = { slug: articleSlug, type, url: articleUrl, title, description };
      switch (type) {
        case 'article':
          reply.send({
            ...summary,
            body,
            related_articles: queries.getRelatedArticles(data?.relatedArticles ?? [])
          });
          break;
        case 'video':
          reply.send({
            ...summary,
            youtube_id: data?.youtube_id,
            related_articles: queries.getRelatedArticles(data?.relatedArticles ?? [])
          });
          break;
        case 'index':
          reply.send({ ...summary, items: data?.items });
          break;
        default:
          reply.send(summary);
      }
    } catch (error) {
      req.log.error({ err: error }, 'Article lookup failed');
      reply.code(500).send({ error: 'There was an error processing your request' });
    }
  };
}
