CREATE TABLE collections (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL
);

CREATE TABLE menus (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  data TEXT NOT NULL
);

CREATE TABLE articles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  slug TEXT NOT NULL,
  filePath TEXT NOT NULL,
  url TEXT NOT NULL UNIQUE,
  body TEXT,
  data TEXT,
  collectionId INTEGER REFERENCES collections(id)
);

CREATE INDEX articles_slug_idx ON articles (slug);

CREATE VIRTUAL TABLE searchable_articles USING fts5(title, body);

CREATE TABLE articles_to_searchable_articles (
  article_id INTEGER NOT NULL,
  searchable_article_id INTEGER NOT NULL
);
