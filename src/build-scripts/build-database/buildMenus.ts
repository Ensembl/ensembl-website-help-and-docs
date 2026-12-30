import path from 'path';

import config from '../../../config.ts';

import { createMenu } from './build-menus/buildMenus.ts';
import { menuNameToPathMap } from './menuNameToPathMap.ts';

const { docsPath } = config;

const menuPaths = [...menuNameToPathMap.entries()]
  .map(([name, dirname]) =>
    [name, path.resolve(docsPath, dirname, 'toc.yml')]
  );


const buildMenus = () => Promise.all(
  menuPaths.map(async ([name, tocPath]) => {
    try {
      const data = await createMenu({ tocPath, urlNamespace: `/${name}` });
      return { name, data };
    } catch (error) {
      throw new Error(`Error building the ${name} menu from ${tocPath}`, { cause: error });
    }
  })
);

export default buildMenus;
