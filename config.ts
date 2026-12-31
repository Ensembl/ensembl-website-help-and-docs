import path from 'node:path';

const host = process.env.HOST || 'http://127.0.0.1:3000';
const publicPath = process.env.PUBLIC_PATH || '/api';

const docsPath = path.resolve(import.meta.dirname, 'docs');
const buildPath = path.resolve(import.meta.dirname, 'build');

export default {
  host,
  publicPath,
  docsPath,
  buildPath,
  buildImagesPath: path.join(buildPath, 'images'),
  databasePath: path.join(buildPath, 'database.sqlite')
};
