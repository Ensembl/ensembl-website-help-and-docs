import { readFileSync } from 'node:fs';
import type { DatabaseSync } from 'node:sqlite';

export default function prepareDatabase(database: DatabaseSync): void {
  const schema = readFileSync(new URL('./schema.sql', import.meta.url), 'utf8');
  database.exec(schema);
}
