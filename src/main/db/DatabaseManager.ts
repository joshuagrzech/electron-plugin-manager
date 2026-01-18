import Database from 'better-sqlite3';
import { app } from 'electron';
import path from 'path';
import { Plugin } from '../../shared/types';

export class DatabaseManager {
  private db: Database.Database;

  constructor(dbPathOverride?: string) {
    const dbPath = dbPathOverride || (process.env.NODE_ENV === 'development'
      ? path.join(process.cwd(), 'plugins.dev.db')
      : path.join(app.getPath('userData'), 'plugins.db'));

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

    this.migrateV3();
    this.migrateV4();
    this.migrateV5();
    this.migrateV6();
  }

  private migrateV3(): void {
    const columns = this.db.prepare("PRAGMA table_info(plugins)").all() as any[];
    const columnNames = columns.map(c => c.name);

    if (!columnNames.includes('is_bridged')) {
      this.db.exec(`ALTER TABLE plugins ADD COLUMN is_bridged INTEGER DEFAULT 0`);
    }
  }

  private migrateV4(): void {
    const columns = this.db.prepare("PRAGMA table_info(plugins)").all() as any[];
    const columnNames = columns.map(c => c.name);

    if (!columnNames.includes('category')) {
      this.db.exec(`ALTER TABLE plugins ADD COLUMN category TEXT`);
    }
  }

  private migrateV5(): void {
    const tables = this.db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='presets'").all();
    if (tables.length === 0) {
      this.db.exec(`
        CREATE TABLE presets (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          plugin_id TEXT NOT NULL,
          path TEXT UNIQUE NOT NULL,
          content TEXT,
          category TEXT,
          rating INTEGER CHECK (rating >= 0 AND rating <= 5),
          notes TEXT,
          author TEXT,
          version TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (plugin_id) REFERENCES plugins(id) ON DELETE CASCADE
        );
        CREATE INDEX idx_presets_name ON presets(name);
        CREATE INDEX idx_presets_plugin_id ON presets(plugin_id);
        CREATE INDEX idx_presets_category ON presets(category);

        CREATE TABLE preset_tags (
          preset_id TEXT NOT NULL,
          tag_id INTEGER NOT NULL,
          PRIMARY KEY (preset_id, tag_id),
          FOREIGN KEY (preset_id) REFERENCES presets(id) ON DELETE CASCADE,
          FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
        );
      `);
    }
  }

  private migrateV6(): void {
    const pluginsColumns = this.db.prepare("PRAGMA table_info(plugins)").all() as any[];
    const pluginsColumnNames = pluginsColumns.map(c => c.name);

    if (!pluginsColumnNames.includes('factory_preset_path')) {
      this.db.exec(`ALTER TABLE plugins ADD COLUMN factory_preset_path TEXT`);
    }
    if (!pluginsColumnNames.includes('user_preset_path')) {
      this.db.exec(`ALTER TABLE plugins ADD COLUMN user_preset_path TEXT`);
    }

    const presetsColumns = this.db.prepare("PRAGMA table_info(presets)").all() as any[];
    const presetsColumnNames = presetsColumns.map(c => c.name);

    if (!presetsColumnNames.includes('folder_path')) {
      this.db.exec(`ALTER TABLE presets ADD COLUMN folder_path TEXT`);
    }
  }

  public getDb(): Database.Database {
    return this.db;
  }

  public upsertPlugin(plugin: Plugin): void {
    const stmt = this.db.prepare(`
      INSERT INTO plugins (id, name, path, format, manufacturer, version, is_bridged, category, factory_preset_path, user_preset_path)
      VALUES (@id, @name, @path, @format, @manufacturer, @version, @is_bridged, @category, @factory_preset_path, @user_preset_path)
      ON CONFLICT(path) DO UPDATE SET
        name = excluded.name,
        format = excluded.format,
        manufacturer = excluded.manufacturer,
        version = excluded.version,
        is_bridged = excluded.is_bridged,
        category = COALESCE(excluded.category, plugins.category),
        factory_preset_path = COALESCE(excluded.factory_preset_path, plugins.factory_preset_path),
        user_preset_path = COALESCE(excluded.user_preset_path, plugins.user_preset_path),
        scanned_at = CURRENT_TIMESTAMP
    `);
    
    // Ensure boolean is converted to 0/1 for SQLite
    const params = {
      ...plugin,
      is_bridged: plugin.is_bridged ? 1 : 0,
      category: plugin.category || null,
      factory_preset_path: plugin.factory_preset_path || null,
      user_preset_path: plugin.user_preset_path || null
    };
    
    stmt.run(params);
  }

  public getAllPlugins(): Plugin[] {
    const stmt = this.db.prepare('SELECT * FROM plugins ORDER BY name ASC');
    const plugins = stmt.all() as any[];
    
    return plugins.map(p => {
      const tags = this.db.prepare(`
        SELECT t.name FROM tags t
        JOIN plugin_tags pt ON t.id = pt.tag_id
        WHERE pt.plugin_id = ?
      `).all(p.id) as { name: string }[];

      return {
        ...p,
        is_favorite: Boolean(p.is_favorite),
        is_bridged: Boolean(p.is_bridged),
        tags: tags.map(t => t.name)
      };
    });
  }

  public updatePluginAnnotations(id: string, updates: { rating?: number, notes?: string, is_favorite?: boolean, manufacturer?: string, category?: string, factory_preset_path?: string, user_preset_path?: string }): void {
    const fields: string[] = [];
    const params: any = { id };

    if (updates.rating !== undefined) {
      fields.push('rating = @rating');
      params.rating = updates.rating;
    }
    if (updates.notes !== undefined) {
      fields.push('notes = @notes');
      params.notes = updates.notes;
    }
    if (updates.is_favorite !== undefined) {
      fields.push('is_favorite = @is_favorite');
      params.is_favorite = updates.is_favorite ? 1 : 0;
    }
    if (updates.manufacturer !== undefined) {
      fields.push('manufacturer = @manufacturer');
      params.manufacturer = updates.manufacturer;
    }
    if (updates.category !== undefined) {
      fields.push('category = @category');
      params.category = updates.category;
    }
    if (updates.factory_preset_path !== undefined) {
      fields.push('factory_preset_path = @factory_preset_path');
      params.factory_preset_path = updates.factory_preset_path;
    }
    if (updates.user_preset_path !== undefined) {
      fields.push('user_preset_path = @user_preset_path');
      params.user_preset_path = updates.user_preset_path;
    }

    if (fields.length === 0) return;

    const sql = `UPDATE plugins SET ${fields.join(', ')} WHERE id = @id`;
    this.db.prepare(sql).run(params);
  }

  public getAllManufacturers(): string[] {
    const rows = this.db.prepare('SELECT DISTINCT manufacturer FROM plugins WHERE manufacturer IS NOT NULL AND manufacturer != \'Unknown\' ORDER BY manufacturer ASC').all() as { manufacturer: string }[];
    return rows.map(r => r.manufacturer);
  }

  public getAllTags(): { id: number, name: string }[] {
    return this.db.prepare('SELECT * FROM tags ORDER BY name ASC').all() as { id: number, name: string }[];
  }

  public getPluginTags(pluginId: string): string[] {
    const rows = this.db.prepare(`
      SELECT t.name FROM tags t
      JOIN plugin_tags pt ON t.id = pt.tag_id
      WHERE pt.plugin_id = ?
      ORDER BY t.name ASC
    `).all(pluginId) as { name: string }[];
    return rows.map(r => r.name);
  }

  public addTag(name: string): number {
    const insert = this.db.prepare('INSERT OR IGNORE INTO tags (name) VALUES (?)');
    const info = insert.run(name);
    
    if (info.changes > 0) {
      return info.lastInsertRowid as number;
    }
    
    const row = this.db.prepare('SELECT id FROM tags WHERE name = ?').get(name) as { id: number };
    return row.id;
  }
  
  public addPluginTag(pluginId: string, tagName: string): void {
    const tagId = this.addTag(tagName);
    this.db.prepare('INSERT OR IGNORE INTO plugin_tags (plugin_id, tag_id) VALUES (?, ?)').run(pluginId, tagId);
  }
  
  public removePluginTag(pluginId: string, tagName: string): void {
    const tag = this.db.prepare('SELECT id FROM tags WHERE name = ?').get(tagName) as { id: number } | undefined;
    if (!tag) return;
    
    this.db.prepare('DELETE FROM plugin_tags WHERE plugin_id = ? AND tag_id = ?').run(pluginId, tag.id);
  }

  public deleteTagGlobal(tagName: string): void {
    this.db.prepare('DELETE FROM tags WHERE name = ?').run(tagName);
  }

  public upsertPreset(preset: Preset): void {
    const stmt = this.db.prepare(`
      INSERT INTO presets (id, name, plugin_id, path, folder_path, content, category, rating, notes, author, version)
      VALUES (@id, @name, @plugin_id, @path, @folder_path, @content, @category, @rating, @notes, @author, @version)
      ON CONFLICT(path) DO UPDATE SET
        name = excluded.name,
        plugin_id = excluded.plugin_id,
        folder_path = excluded.folder_path,
        content = excluded.content,
        category = COALESCE(excluded.category, presets.category),
        rating = COALESCE(excluded.rating, presets.rating),
        notes = COALESCE(excluded.notes, presets.notes),
        author = excluded.author,
        version = excluded.version
    `);
    
    const params = {
      ...preset,
      folder_path: preset.folder_path || null,
      content: preset.content || null,
      category: preset.category || null,
      rating: preset.rating !== undefined ? preset.rating : null,
      notes: preset.notes || null,
      author: preset.author || null,
      version: preset.version || null
    };
    
    stmt.run(params);
  }

  public getPresetsForPlugin(pluginId: string): Preset[] {
    const stmt = this.db.prepare('SELECT * FROM presets WHERE plugin_id = ? ORDER BY name ASC');
    const rows = stmt.all(pluginId) as any[];
    return rows.map(r => this.mapPreset(r));
  }

  public getAllPresets(): Preset[] {
    const stmt = this.db.prepare('SELECT * FROM presets ORDER BY name ASC');
    const rows = stmt.all() as any[];
    return rows.map(r => this.mapPreset(r));
  }

  private mapPreset(row: any): Preset {
    const tags = this.db.prepare(`
      SELECT t.name FROM tags t
      JOIN preset_tags pt ON t.id = pt.tag_id
      WHERE pt.preset_id = ?
    `).all(row.id) as { name: string }[];

    return {
      ...row,
      tags: tags.map(t => t.name)
    };
  }
}
