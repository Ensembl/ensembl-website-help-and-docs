import assert from 'node:assert/strict';
import path from 'node:path';
import { describe, it } from 'node:test';

import { createMenu } from '../buildMenus.ts';

describe('createMenu', () => {
  /*
    The tests below will create a menu from the files in the './fixtures' folder

    TODO:
      - decide on the flexibility of names for the toc.yml files:
        - only toc or both toc and TOC?
        - only yml, or both yml and yaml?
  */

  const rootTOCDirectoryPath = path.resolve(import.meta.dirname, 'fixture');
  const pathToToc = path.join(rootTOCDirectoryPath, 'toc.yml');

  it('correctly builds data about files in the same directory as toc.yml', async () => {
    const menu = await createMenu({ tocPath: pathToToc, urlNamespace: '/root' });
    const homePageMenuItem = menu.find(item => item.name === 'Home page');
    const siblingPageMenuItem = menu.find(item => item.name === 'Top-level sibling page');

    assert.equal(homePageMenuItem?.path, path.join(rootTOCDirectoryPath, 'index.md'));
    assert.equal(homePageMenuItem?.url, '/'); // explicitly defined in toc.yml
    assert.equal(siblingPageMenuItem?.path, path.join(rootTOCDirectoryPath, 'sibling.md'));
    assert.equal(siblingPageMenuItem?.url, '/root/articles/top-level-sibling-page');
  });

  it('assigns the type of article to a menu item by default', async () => {
    const menu = await createMenu({ tocPath: pathToToc, urlNamespace: '/root' });
    const defaultArticleItem = menu.find(({ name }) => name === 'Top-level sibling page'); // it doesn't have explicit article type in the TOC
    assert.equal(defaultArticleItem?.type, 'article');
  });

  it('respects the type of a item menu indicated in the TOC', async () => {
    const menu = await createMenu({ tocPath: pathToToc, urlNamespace: '/root' });
    const explicitlyArticleItem = menu.find(({ name }) => name === 'Explicitly an article page'); // type set to "article" in TOC
    const videoItem = menu.find(({ name }) => name === 'A video page'); // type set to "video" in TOC
    assert.equal(explicitlyArticleItem?.type, 'article');
    assert.equal(videoItem?.type, 'video');
  });

  it('assigns a page to a collection menu item if topicHref is provided', async () => {
    const menu = await createMenu({ tocPath: pathToToc, urlNamespace: '/root' });
    const collectionMenuWithOwnPage = menu.find(({ name }) => name === 'Parent menu item with its own page');
    assert.ok(collectionMenuWithOwnPage?.items);
    assert.equal(collectionMenuWithOwnPage.type, 'collection');
    assert.equal(collectionMenuWithOwnPage.url, '/test-collection-with-own-file'); // as defined in the toc.yml file
    assert.equal(collectionMenuWithOwnPage.path?.endsWith('index.md'), true); // points to a file provided in the menu
  });

  it('uses absolute urls for menu items if provided', async () => {
    const menu = await createMenu({ tocPath: pathToToc, urlNamespace: '/root' });
    const pageWithAbsoluteUrl = menu.find(({ name }) =>
      name === 'Page from an external resource');
    assert.equal(pageWithAbsoluteUrl?.url, 'https://example.com'); // as defined in the TOC file
  });
});
