import path from 'node:path';
import type { DatabaseSync } from 'node:sqlite';

import parse from 'rehype-parse';
import stringify from 'rehype-stringify';
import { unified } from 'unified';
import type { Node } from 'unist';
import { visitParents } from 'unist-util-visit-parents';

type ArticleRow = {
  id: number;
  filePath: string;
  url: string | null;
  body: string | null;
};

type Anchor = Node & {
  properties: {
    href: string;
    rel?: string;
    target?: string;
  };
};

export async function setInternalLinks(database: DatabaseSync): Promise<void> {
  const articles = database.prepare(
    'SELECT id, filePath, url, body FROM articles ORDER BY id'
  ).all() as ArticleRow[];
  const urlsByPath = new Map(articles.map(({ filePath, url }) => [filePath, url]));
  const updateBody = database.prepare('UPDATE articles SET body = :body WHERE id = :id');

  for (const { id, filePath, body } of articles) {
    if (!body) {
      continue;
    }

    const processed = await unified()
      .use(parse)
      .use(() => (tree: Node) => {
        visitParents(tree, node => {
          if (isAnchor(node)) {
            rewriteLink(node, filePath, urlsByPath);
          }
        });
      })
      .use(stringify)
      .process(body);

    updateBody.run({ id, body: String(processed) });
  }
}

function isAnchor(node: Node): node is Anchor {
  return node.type === 'element'
    && 'tagName' in node
    && node.tagName === 'a'
    && 'properties' in node
    && typeof (node.properties as Anchor['properties'] | undefined)?.href === 'string';
}

function rewriteLink(anchor: Anchor, filePath: string, urlsByPath: ReadonlyMap<string, string | null>) {
  const { href } = anchor.properties;

  if (URL.canParse(href)) {
    anchor.properties.rel = 'nofollow';
    anchor.properties.target = '_blank';
    return;
  }

  const relativeLink = /^([^?#]+)(.*)$/.exec(href);
  if (!relativeLink) {
    return;
  }

  const [, relativePath, suffix] = relativeLink;
  const linkedPath = path.join(path.dirname(filePath), relativePath);
  const url = urlsByPath.get(linkedPath);
  if (url) {
    anchor.properties.href = url + suffix;
  }
}
