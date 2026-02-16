import * as SQLite from 'expo-sqlite';
import { CONFIG } from '../shared/constants/config';
import { runMigrations } from './migrationManager';

let db: SQLite.SQLiteDatabase | null = null;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (db) return db;
  db = await SQLite.openDatabaseAsync(CONFIG.DATABASE_NAME);
  await db.execAsync('PRAGMA journal_mode = WAL;');
  await db.execAsync('PRAGMA foreign_keys = ON;');
  await runMigrations(db);
  return db;
}

export function getDatabaseSync(): SQLite.SQLiteDatabase {
  if (!db) {
    throw new Error('Database not initialized. Call getDatabase() first.');
  }
  return db;
}
