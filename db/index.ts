import 'dotenv/config';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import Database from 'better-sqlite3';
import * as authSchema from './schema/auth';
import * as librarySchema from './schema/library';

let dbPath = process.env.DATABASE_URL || './dev.db';

// Remove file: prefix if present
if (dbPath.startsWith('file:')) {
  dbPath = dbPath.replace('file:', '');
}

const sqlite = new Database(dbPath);
export const db = drizzle(sqlite, {
    schema: { ...authSchema, ...librarySchema }
});

export { authSchema, librarySchema };