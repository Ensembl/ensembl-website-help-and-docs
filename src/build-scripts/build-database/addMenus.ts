import type { DatabaseSync } from 'node:sqlite';

import type { ParsedMenuItem } from './build-menus/buildMenus.ts';

type MenuToStore = {
  name: string;
  data: ParsedMenuItem[];
};

type StoredMenuItem = Pick<ParsedMenuItem, 'name' | 'type' | 'url'> & {
  items?: StoredMenuItem[];
};

function toStoredMenuItem({
  name,
  type,
  url,
  items
}: ParsedMenuItem): StoredMenuItem {
  return {
    name,
    type,
    url,
    items: items?.map(toStoredMenuItem)
  };
}

export default function addMenus(
  database: DatabaseSync,
  menus: MenuToStore[]
): void {
  const insertMenu = database.prepare(
    'INSERT INTO menus (name, data) VALUES (?, ?)'
  );

  for (const { name, data } of menus) {
    insertMenu.run(name, JSON.stringify(data.map(toStoredMenuItem)));
  }
}
