import Database from 'better-sqlite3';
import { app } from 'electron';
import path from 'path';

export class DatabaseManager {
  private db: Database.Database;

  constructor() {
    const dbPath = process.env.NODE_ENV === 'development'
      ? path.join(process.cwd(), 'plugins.dev.db')
      : path.join(app.getPath('userData'), 'plugins.db');

    this.db = new Database(dbPath);
    this.initializeSchema();
  }

  private initializeSchema(): void {
    const createTableSql = `
      CREATE TABLE IF NOT EXISTS plugins (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        path TEXT UNIQUE NOT NULL,
        format TEXT NOT NULL,
        manufacturer TEXT,
        version TEXT,
        scanned_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `;
    this.db.exec(createTableSql);
  }

  public getDb(): Database.Database {
    return this.db;
  }
}
