import path from 'node:path';
import type { DatabaseSync } from 'node:sqlite';

import { fromDocumentsRoot } from '../filePathHelpers.ts';

import type { ParsedArticle } from '../../types/ParsedArticle.ts';
import type { ParsedIndexPage } from '../../types/ParsedIndexPage.ts';
import type { ParsedVideo } from '../../types/ParsedVideo.ts';

type ParsedFile = (ParsedArticle | ParsedIndexPage | ParsedVideo) & { url: string };

type StoredArticle = {
  id: number;
  url: string;
};

const getPreparedDbStatements = (database: DatabaseSync) => {
  const insertCollectionStatement = database.prepare(
    'INSERT INTO collections (name) VALUES (:name)'
  );

  const insertArticleStatement = database.prepare(`
    INSERT INTO articles (
      type, title, description, slug, filePath, url, body, collectionId
    ) VALUES (
      :type, :title, :description, :slug, :filePath, :url, :body, :collectionId
    )
  `);

  const updateArticleDataStatement = database.prepare(
    'UPDATE articles SET data = :data WHERE id = :id'
  );

  return {
    insertCollection: insertCollectionStatement,
    insertArticle: insertArticleStatement,
    updateArticleData: updateArticleDataStatement
  };
};

export default function addArticles(
  database: DatabaseSync,
  files: ParsedFile[]
) {
  const dbStatements = getPreparedDbStatements(database);

  const collectionIds = new Map<string, number>();
  const articlesByPath = new Map<string, StoredArticle>();

  const savedArticles = files.map(file => {
    let collectionId: number | null = null;

    if (file.collection) {
      collectionId = collectionIds.get(file.collection)
        ?? Number(dbStatements.insertCollection.run({ name: file.collection }).lastInsertRowid);
      collectionIds.set(file.collection, collectionId);
    }

    const filePath = fromDocumentsRoot(file.path);
    const { url } = file;
    const { lastInsertRowid } = dbStatements.insertArticle.run({
      type: file.type,
      title: file.title || 'empty title',
      description: file.description || 'empty description',
      slug: file.slug,
      filePath,
      url,
      body: file.type === 'article' ? file.html : null,
      collectionId
    });

    const id = Number(lastInsertRowid);
    articlesByPath.set(filePath, { id, url });

    return { file, filePath, id };
  });

  for (const { file, filePath, id } of savedArticles) {
    const data = buildArticleData(file, filePath, articlesByPath);

    if (data !== undefined) {
      dbStatements.updateArticleData.run({ data: JSON.stringify(data), id });
    }
  }
}

function buildArticleData(
  file: ParsedFile,
  filePath: string,
  articlesByPath: ReadonlyMap<string, StoredArticle>
) {
  switch (file.type) {
    case 'video':
      return { youtube_id: file.youtube_id };

    case 'index':
      return {
        items: file.items.map(({ title, summary, href }) => ({
          title,
          summary,
          url: getLinkedArticle(filePath, href, articlesByPath).url
        }))
      };

    case 'article':
      if (file.related_articles?.length) {
        return {
          relatedArticles: file.related_articles.map(
            ({ href }) => getLinkedArticle(filePath, href, articlesByPath).id
          )
        };
      }
      return undefined;
  }
}

function getLinkedArticle(
  sourcePath: string,
  href: string,
  articlesByPath: ReadonlyMap<string, StoredArticle>
): StoredArticle {
  const targetPath = path.join(path.dirname(sourcePath), href);
  const article = articlesByPath.get(targetPath);

  if (!article) {
    throw new Error(`Incorrect path for related article provided in ${sourcePath}: ${targetPath}`);
  }

  return article;
}
