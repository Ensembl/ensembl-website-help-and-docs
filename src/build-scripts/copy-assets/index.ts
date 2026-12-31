import { cpSync, mkdirSync } from 'node:fs';
import { glob } from 'node:fs/promises';
import path from 'node:path';

import config from '../../../config.ts';

const copyAssets = async () => {
  const { docsPath, buildImagesPath } = config;
  const extensions = [
    'gif',
    'jpg',
    'jpeg',
    'png',
    'pdf',
    'svg'
  ];

  const patterns = extensions.map(ext => `**/*.${ext}`);
  mkdirSync(buildImagesPath, { recursive: true });
  for await (const entry of glob(patterns, { cwd: docsPath, withFileTypes: true })) {
    if (!entry.isFile()) {
      continue;
    }

    const filePath = path.join(entry.parentPath, entry.name);
    const internalPath = path.relative(docsPath, filePath);
    const destinationPath = path.resolve(buildImagesPath, internalPath);
    cpSync(filePath, destinationPath);
  }

  console.log('Static assets copied successfully');
};

export default copyAssets;
