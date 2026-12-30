import type { DatabaseSync } from 'node:sqlite';

export default function buildIndex(database: DatabaseSync): void {
  database.exec(`
    INSERT INTO searchable_articles (rowid, title, body)
    SELECT id, title, body
    FROM articles
    WHERE url <> '' AND body <> '';

    INSERT INTO articles_to_searchable_articles (article_id, searchable_article_id)
    SELECT rowid, rowid FROM searchable_articles;
  `);
}
