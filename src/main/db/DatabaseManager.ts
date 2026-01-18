import Database from 'better-sqlite3';
import { app } from 'electron';
import path from 'path';
import { Plugin } from '../../shared/types';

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

    this.migrateV2();
  }

  private migrateV2(): void {
    const columns = this.db.prepare("PRAGMA table_info(plugins)").all() as any[];
    const columnNames = columns.map(c => c.name);

    if (!columnNames.includes('rating')) {
      this.db.exec(`ALTER TABLE plugins ADD COLUMN rating INTEGER CHECK (rating >= 0 AND rating <= 5)`);
    }
    if (!columnNames.includes('notes')) {
      this.db.exec(`ALTER TABLE plugins ADD COLUMN notes TEXT`);
    }
    if (!columnNames.includes('is_favorite')) {
      this.db.exec(`ALTER TABLE plugins ADD COLUMN is_favorite INTEGER DEFAULT 0`);
    }

    this.db.exec(`
      CREATE TABLE IF NOT EXISTS tags (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT UNIQUE NOT NULL
      );
    `);

    this.db.exec(`
      CREATE TABLE IF NOT EXISTS plugin_tags (
        plugin_id TEXT NOT NULL,
        tag_id INTEGER NOT NULL,
        PRIMARY KEY (plugin_id, tag_id),
        FOREIGN KEY (plugin_id) REFERENCES plugins(id) ON DELETE CASCADE,
        FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
      );
    `);
  }

  public getDb(): Database.Database {
    return this.db;
  }

  public upsertPlugin(plugin: Plugin): void {
    const stmt = this.db.prepare(`
      INSERT INTO plugins (id, name, path, format, manufacturer, version)
      VALUES (@id, @name, @path, @format, @manufacturer, @version)
      ON CONFLICT(path) DO UPDATE SET
        name = excluded.name,
        format = excluded.format,
        manufacturer = excluded.manufacturer,
        version = excluded.version,
        scanned_at = CURRENT_TIMESTAMP
    `);
    stmt.run(plugin);
  }

  public getAllPlugins(): Plugin[] {
    const stmt = this.db.prepare('SELECT * FROM plugins ORDER BY name ASC');
    return stmt.all() as Plugin[];
  }
}
