import { cpSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { globby } from 'globby';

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

  const patterns = extensions.map(ext => `${docsPath}/**/*.${ext}`);
  const filePaths = await globby(patterns);
  mkdirSync(buildImagesPath, { recursive: true });
  filePaths.forEach((filePath) => {
    const internalPath = path.relative(docsPath, filePath);
    const destinationPath = path.resolve(buildImagesPath, internalPath);
    cpSync(filePath, destinationPath);
  });

  console.log('Static assets copied successfully');
};

export default copyAssets;
