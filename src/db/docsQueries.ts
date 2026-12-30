import type { DatabaseSync } from 'node:sqlite';

type ArticleRow = {
  id: number;
  type: string;
  title: string;
  description: string;
  slug: string;
  filePath: string;
  url: string | null;
  body: string | null;
  data: string | null;
};

type ArticleData = {
  relatedArticles?: number[];
  youtube_id?: string;
  items?: { title: string; summary: string; url: string | null }[];
};

type MenuRow = { name: string; data: string };

export type DocsQueries = ReturnType<typeof createDocsQueries>;

export function createDocsQueries(database: DatabaseSync) {
  const articleColumns = 'id, type, title, description, slug, filePath, url, body, data';
  const selectArticle = `SELECT ${articleColumns} FROM articles`;
  const articleBySlug = database.prepare(`${selectArticle} WHERE slug = :value ORDER BY id LIMIT 1`);
  const articleByUrl = database.prepare(`${selectArticle} WHERE url = :value ORDER BY id LIMIT 1`);
  const relatedArticle = database.prepare('SELECT title, type, url, slug FROM articles WHERE id = :id');
  const collectionByName = database.prepare(
    'SELECT id FROM collections WHERE name = :name ORDER BY id LIMIT 1'
  );
  const collectionArticles = database.prepare(
    `${selectArticle} WHERE collectionId = :collectionId ORDER BY id`
  );
  const menuByName = database.prepare(
    'SELECT name, data FROM menus WHERE name = :name ORDER BY id LIMIT 1'
  );
  const searchArticles = database.prepare(`
    SELECT title, url, body
    FROM articles
    WHERE id IN (
      SELECT article_id
      FROM articles_to_searchable_articles
      WHERE searchable_article_id IN (
        SELECT rowid
        FROM searchable_articles
        WHERE searchable_articles MATCH :query
        ORDER BY rank
      )
    )
  `);

  return {
    getArticle(key: 'slug' | 'url', value: string) {
      const statement = key === 'slug' ? articleBySlug : articleByUrl;
      const row = statement.get({ value }) as ArticleRow | undefined;
      return row && decodeArticle(row);
    },

    getRelatedArticles(ids: number[]) {
      return ids.map(id => relatedArticle.get({ id }) ?? {});
    },

    getCollection(name: string) {
      const collection = collectionByName.get({ name }) as { id: number } | undefined;
      if (collection) {
        const rows = collectionArticles.all({ collectionId: collection.id }) as ArticleRow[];
        return rows.map(decodeArticle);
      }
    },

    getMenu(name: string) {
      const menu = menuByName.get({ name }) as MenuRow | undefined;
      return menu && { name: menu.name, items: JSON.parse(menu.data) as unknown };
    },

    search(query: string) {
      return searchArticles.all({ query });
    }
  };
}

function decodeArticle({ data, ...article }: ArticleRow) {
  return { ...article, data: data === null ? null : JSON.parse(data) as ArticleData };
}
