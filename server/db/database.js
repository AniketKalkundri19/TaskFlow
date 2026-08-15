import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = process.env.DATABASE_PATH || path.join(__dirname, '..', 'taskflow.db');

export const db = new Database(dbPath);

// Enable foreign keys
db.pragma('foreign_keys = ON');

export function initializeDatabase() {
  const schemaPath = path.join(__dirname, 'schema.sql');
  const schema = fs.readFileSync(schemaPath, 'utf8');
  db.exec(schema);
  console.log(`Database initialized at ${dbPath}`);
}

export function clearDatabase() {
  db.exec('DROP TABLE IF EXISTS tasks;');
  db.exec('DROP TABLE IF EXISTS columns;');
  db.exec('DROP TABLE IF EXISTS boards;');
}
