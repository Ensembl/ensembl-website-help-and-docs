import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { after, before, test } from 'node:test';

import config from '../../config.ts';
import addArticles from '../build-scripts/build-database/addArticles.ts';
import addMenus from '../build-scripts/build-database/addMenus.ts';
import buildIndex from '../build-scripts/build-index/index.ts';
import prepareDatabase from '../db/prepareDatabase.ts';
import createApp from './app.ts';

const article = {
  type: 'article' as const,
  title: 'Genome browser',
  description: 'A quick guide',
  slug: 'genome-browser',
  url: '/help/genome-browser',
  path: join(config.docsPath, 'genome-browser.md'),
  collection: 'getting-started',
  status: 'published',
  html: '<p>Browse a genome.</p>'
};
const menuItem = { name: article.title, type: article.type, url: article.url };
const image = '<svg xmlns="http://www.w3.org/2000/svg"></svg>';
let imagesPath: string;
let database: DatabaseSync;
let app: ReturnType<typeof createApp>;

before(async () => {
  imagesPath = mkdtempSync(join(tmpdir(), 'ensembl-docs-http-'));
  writeFileSync(join(imagesPath, 'example.svg'), image);

  database = new DatabaseSync(':memory:');
  prepareDatabase(database);
  addArticles(database, [article]);
  addMenus(database, [{ name: 'help', data: [{ ...menuItem, path: article.path }] }]);
  buildIndex(database);
  app = createApp(database, { imagesPath });
  await app.ready();
});

after(async () => {
  try {
    if (app) {
      await app.close();
    } else {
      database?.close();
    }
  } finally {
    if (imagesPath) {
      rmSync(imagesPath, { recursive: true });
    }
  }
});

test('returns an article by slug or URL and gives the slug precedence', async () => {
  const expected = {
    slug: article.slug, url: article.url, type: article.type,
    title: article.title, description: article.description,
    body: article.html, related_articles: []
  };
  for (const query of [
    `slug=${article.slug}&url=missing`,
    `url=${encodeURIComponent(article.url)}`
  ]) {
    const response = await app.inject(`/api/article?${query}`);
    assert.equal(response.statusCode, 200);
    assert.deepEqual(response.json(), expected);
  }
});

test('serves collections, menus, and search results from SQLite', async () => {
  const collection = await app.inject('/api/collection?name=getting-started');
  assert.equal(collection.statusCode, 200);
  assert.deepEqual(collection.json(), [{
    id: 1, type: article.type, title: article.title, description: article.description,
    slug: article.slug, filePath: '/genome-browser.md', url: article.url, body: article.html,
    data: null
  }]);

  const menu = await app.inject('/api/menus?name=help');
  assert.equal(menu.statusCode, 200);
  assert.deepEqual(menu.json(), { name: 'help', items: [menuItem] });

  const search = await app.inject('/api/search?query=genome');
  assert.equal(search.statusCode, 200);
  assert.deepEqual(search.json(), [{ title: article.title, url: article.url, body: article.html }]);
});

test('preserves query validation and missing-content responses', async () => {
  const cases = [
    ['/api/article', 400, 'Url and slug parameters cannot both be empty'],
    ['/api/article?slug=missing', 404, 'Article not found'],
    ['/api/collection?name=missing', 404, 'No articles found'],
    ['/api/menus?name=help&name=other', 400, 'Name query parameter cannot be empty'],
    ['/api/menus?name=missing', 404, 'Menu not found'],
    ['/api/search', 400, 'Query parameter cannot be empty']
  ] as const;
  for (const [url, status, error] of cases) {
    const response = await app.inject(url);
    assert.equal(response.statusCode, status, url);
    assert.deepEqual(response.json(), { error }, url);
  }
});

test('serves the legacy healthcheck and generated images', async () => {
  const healthcheck = await app.inject('/api/healthcheck');
  assert.equal(healthcheck.statusCode, 200);
  assert.deepEqual(healthcheck.json(), { message: 'Doing fine' });
  assert.equal(healthcheck.headers['access-control-allow-origin'], '*');

  const asset = await app.inject('/api/images/example.svg');
  assert.equal(asset.statusCode, 200);
  assert.equal(asset.headers['content-type'], 'image/svg+xml');
  assert.equal(asset.body, image);
  assert.equal((await app.inject('/api/images/missing.svg')).statusCode, 404);
});
