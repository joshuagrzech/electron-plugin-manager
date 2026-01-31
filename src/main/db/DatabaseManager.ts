import Database from 'better-sqlite3'
import { app } from 'electron'
import path from 'path'
import { v4 as uuidv4 } from 'uuid'
import {
  Plugin,
  Preset,
  Session,
  SessionWithPlugins,
  Project,
  ProjectWithStats,
  SessionType,
  SessionTypeStats,
  AnalyticsSummary,
  SessionTypeBreakdown,
  ProjectBreakdown,
  DurationStats,
  PluginUsage,
  VendorStats,
  PluginWithLastUsed
} from '../../shared/types'

interface ColumnInfo {
  name: string
  type: string
  notnull: number
  dflt_value: string | null
  pk: number
}

export class DatabaseManager {
  private db: Database.Database

  constructor(dbPathOverride?: string) {
    const dbPath =
      dbPathOverride ||
      (process.env.NODE_ENV === 'development'
        ? path.join(process.cwd(), 'plugins.dev.db')
        : path.join(app.getPath('userData'), 'plugins.db'))

    this.db = new Database(dbPath)
    this.initializeSchema()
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
    `
    this.db.exec(createTableSql)

    this.migrateV2()
    this.migrateV12()
  }

  private migrateV2(): void {
    const columns = this.db.prepare('PRAGMA table_info(plugins)').all() as ColumnInfo[]
    const columnNames = columns.map((c) => c.name)

    if (!columnNames.includes('rating')) {
      this.db.exec(
        `ALTER TABLE plugins ADD COLUMN rating INTEGER CHECK (rating >= 0 AND rating <= 5)`
      )
    }
    if (!columnNames.includes('notes')) {
      this.db.exec(`ALTER TABLE plugins ADD COLUMN notes TEXT`)
    }
    if (!columnNames.includes('is_favorite')) {
      this.db.exec(`ALTER TABLE plugins ADD COLUMN is_favorite INTEGER DEFAULT 0`)
    }

    this.db.exec(`
      CREATE TABLE IF NOT EXISTS tags (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT UNIQUE NOT NULL
      );
    `)

    this.db.exec(`
      CREATE TABLE IF NOT EXISTS plugin_tags (
        plugin_id TEXT NOT NULL,
        tag_id INTEGER NOT NULL,
        PRIMARY KEY (plugin_id, tag_id),
        FOREIGN KEY (plugin_id) REFERENCES plugins(id) ON DELETE CASCADE,
        FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
      );
    `)

    this.migrateV3()
    this.migrateV4()
    this.migrateV5()
    this.migrateV6()
    this.migrateV7()
    this.migrateV8()
    this.migrateV9()
  }

  private migrateV3(): void {
    const columns = this.db.prepare('PRAGMA table_info(plugins)').all() as ColumnInfo[]
    const columnNames = columns.map((c) => c.name)

    if (!columnNames.includes('is_bridged')) {
      this.db.exec(`ALTER TABLE plugins ADD COLUMN is_bridged INTEGER DEFAULT 0`)
    }
  }

  private migrateV4(): void {
    const columns = this.db.prepare('PRAGMA table_info(plugins)').all() as ColumnInfo[]
    const columnNames = columns.map((c) => c.name)

    if (!columnNames.includes('category')) {
      this.db.exec(`ALTER TABLE plugins ADD COLUMN category TEXT`)
    }
  }

  private migrateV5(): void {
    const tables = this.db
      .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='presets'")
      .all()
    if (tables.length === 0) {
      this.db.exec(`
        CREATE TABLE presets (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          plugin_id TEXT NOT NULL,
          path TEXT UNIQUE NOT NULL,
          folder_path TEXT,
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
      `)
    }
  }

  private migrateV6(): void {
    const pluginsColumns = this.db.prepare('PRAGMA table_info(plugins)').all() as ColumnInfo[]
    const pluginsColumnNames = pluginsColumns.map((c) => c.name)

    if (!pluginsColumnNames.includes('factory_preset_path')) {
      this.db.exec(`ALTER TABLE plugins ADD COLUMN factory_preset_path TEXT`)
    }
    if (!pluginsColumnNames.includes('user_preset_path')) {
      this.db.exec(`ALTER TABLE plugins ADD COLUMN user_preset_path TEXT`)
    }

    const presetsColumns = this.db.prepare('PRAGMA table_info(presets)').all() as ColumnInfo[]
    const presetsColumnNames = presetsColumns.map((c) => c.name)

    if (!presetsColumnNames.includes('folder_path')) {
      this.db.exec(`ALTER TABLE presets ADD COLUMN folder_path TEXT`)
    }
  }

  private migrateV7(): void {
    const tables = this.db
      .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='plugin_preset_paths'")
      .all()
    if (tables.length === 0) {
      this.db.exec(`
        CREATE TABLE plugin_preset_paths (
          id TEXT PRIMARY KEY,
          plugin_id TEXT NOT NULL,
          path TEXT NOT NULL,
          type TEXT NOT NULL CHECK (type IN ('factory', 'user')),
          UNIQUE(plugin_id, path),
          FOREIGN KEY (plugin_id) REFERENCES plugins(id) ON DELETE CASCADE
        );
      `)
    }
  }

  private migrateV8(): void {
    const tables = this.db
      .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='plugin_presets'")
      .all()
    if (tables.length === 0) {
      this.db.exec(`
        CREATE TABLE plugin_presets (
          plugin_id TEXT NOT NULL,
          preset_id TEXT NOT NULL,
          PRIMARY KEY (plugin_id, preset_id),
          FOREIGN KEY (plugin_id) REFERENCES plugins(id) ON DELETE CASCADE,
          FOREIGN KEY (preset_id) REFERENCES presets(id) ON DELETE CASCADE
        );
      `)
    }

    const columns = this.db.prepare('PRAGMA table_info(presets)').all() as ColumnInfo[]
    const columnNames = columns.map((c) => c.name)
    if (!columnNames.includes('is_favorite')) {
      this.db.exec(`ALTER TABLE presets ADD COLUMN is_favorite INTEGER DEFAULT 0`)
    }
  }

  private migrateV9(): void {
    const columns = this.db.prepare('PRAGMA table_info(plugins)').all() as ColumnInfo[]
    const columnNames = columns.map((c) => c.name)

    if (!columnNames.includes('logo')) {
      this.db.exec(`ALTER TABLE plugins ADD COLUMN logo TEXT`)
    }

    this.migrateV10()
  }

  private migrateV10(): void {
    // Check if sessions table exists
    const tables = this.db
      .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='sessions'")
      .all()

    if (tables.length === 0) {
      // Create sessions table
      this.db.exec(`
        CREATE TABLE sessions (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          project_name TEXT,
          description TEXT,
          date TEXT NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          is_active INTEGER DEFAULT 0 CHECK (is_active IN (0, 1))
        );

        CREATE INDEX idx_sessions_date ON sessions(date DESC);
        CREATE INDEX idx_sessions_active ON sessions(is_active);
      `)

      // Create session_plugins junction table
      this.db.exec(`
        CREATE TABLE session_plugins (
          id TEXT PRIMARY KEY,
          session_id TEXT NOT NULL,
          plugin_id TEXT NOT NULL,
          added_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          notes TEXT,
          FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE,
          FOREIGN KEY (plugin_id) REFERENCES plugins(id) ON DELETE CASCADE,
          UNIQUE(session_id, plugin_id)
        );

        CREATE INDEX idx_session_plugins_session ON session_plugins(session_id);
        CREATE INDEX idx_session_plugins_plugin ON session_plugins(plugin_id);
        CREATE INDEX idx_session_plugins_added ON session_plugins(added_at);
      `)
    }

    this.migrateV11()
  }

  private migrateV11(): void {
    // Check if projects table exists
    const projectsTable = this.db
      .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='projects'")
      .all()

    if (projectsTable.length === 0) {
      // Create projects table
      this.db.exec(`
        CREATE TABLE projects (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          description TEXT,
          color TEXT DEFAULT '#10b981',
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          is_archived INTEGER DEFAULT 0 CHECK (is_archived IN (0, 1))
        );

        CREATE INDEX idx_projects_archived ON projects(is_archived);
        CREATE INDEX idx_projects_name ON projects(name COLLATE NOCASE);
      `)
    }

    // Add new columns to sessions table
    const sessionColumns = this.db.prepare('PRAGMA table_info(sessions)').all() as ColumnInfo[]
    const sessionColumnNames = sessionColumns.map((c) => c.name)

    if (!sessionColumnNames.includes('project_id')) {
      this.db.exec(
        `ALTER TABLE sessions ADD COLUMN project_id TEXT REFERENCES projects(id) ON DELETE SET NULL`
      )
    }

    if (!sessionColumnNames.includes('session_type')) {
      this.db.exec(
        `ALTER TABLE sessions ADD COLUMN session_type TEXT CHECK (session_type IN ('recording', 'arrangement', 'sound-design', 'mixing', 'mastering', 'creative', 'practice'))`
      )
    }

    if (!sessionColumnNames.includes('started_at')) {
      this.db.exec(`ALTER TABLE sessions ADD COLUMN started_at DATETIME`)
    }

    if (!sessionColumnNames.includes('ended_at')) {
      this.db.exec(`ALTER TABLE sessions ADD COLUMN ended_at DATETIME`)
    }

    if (!sessionColumnNames.includes('duration_seconds')) {
      this.db.exec(`ALTER TABLE sessions ADD COLUMN duration_seconds INTEGER`)
    }

    // Create indexes for new session columns
    this.db.exec(`
      CREATE INDEX IF NOT EXISTS idx_sessions_project ON sessions(project_id);
      CREATE INDEX IF NOT EXISTS idx_sessions_type ON sessions(session_type);
      CREATE INDEX IF NOT EXISTS idx_sessions_started ON sessions(started_at DESC);
    `)

    // Create session_tags table
    const sessionTagsTable = this.db
      .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='session_tags'")
      .all()

    if (sessionTagsTable.length === 0) {
      this.db.exec(`
        CREATE TABLE session_tags (
          session_id TEXT NOT NULL,
          tag_id INTEGER NOT NULL,
          PRIMARY KEY (session_id, tag_id),
          FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE,
          FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
        );

        CREATE INDEX idx_session_tags_session ON session_tags(session_id);
        CREATE INDEX idx_session_tags_tag ON session_tags(tag_id);
      `)
    }
  }

  private migrateV12(): void {
    // Add knowledge base fields to plugins table
    const columns = this.db.prepare('PRAGMA table_info(plugins)').all() as ColumnInfo[]
    const columnNames = columns.map((c) => c.name)

    if (!columnNames.includes('description')) {
      this.db.exec(`ALTER TABLE plugins ADD COLUMN description TEXT`)
    }
    if (!columnNames.includes('how_to')) {
      this.db.exec(`ALTER TABLE plugins ADD COLUMN how_to TEXT`)
    }
    if (!columnNames.includes('best_practices')) {
      this.db.exec(`ALTER TABLE plugins ADD COLUMN best_practices TEXT`)
    }

    // Check if FTS5 table exists
    const ftsTable = this.db
      .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='plugins_fts'")
      .all()

    if (ftsTable.length === 0) {
      // Create FTS5 virtual table
      this.db.exec(`
        CREATE VIRTUAL TABLE plugins_fts USING fts5(
          name,
          manufacturer,
          description,
          how_to,
          best_practices,
          notes,
          content='plugins',
          content_rowid='rowid'
        );
      `)

      // Create triggers to keep FTS5 in sync with plugins table
      this.db.exec(`
        -- Insert trigger
        CREATE TRIGGER plugins_ai AFTER INSERT ON plugins BEGIN
          INSERT INTO plugins_fts(rowid, name, manufacturer, description, how_to, best_practices, notes)
          VALUES (new.rowid, new.name, new.manufacturer, new.description, new.how_to, new.best_practices, new.notes);
        END;

        -- Delete trigger
        CREATE TRIGGER plugins_ad AFTER DELETE ON plugins BEGIN
          INSERT INTO plugins_fts(plugins_fts, rowid, name, manufacturer, description, how_to, best_practices, notes)
          VALUES ('delete', old.rowid, old.name, old.manufacturer, old.description, old.how_to, old.best_practices, old.notes);
        END;

        -- Update trigger
        CREATE TRIGGER plugins_au AFTER UPDATE ON plugins BEGIN
          INSERT INTO plugins_fts(plugins_fts, rowid, name, manufacturer, description, how_to, best_practices, notes)
          VALUES ('delete', old.rowid, old.name, old.manufacturer, old.description, old.how_to, old.best_practices, old.notes);
          INSERT INTO plugins_fts(rowid, name, manufacturer, description, how_to, best_practices, notes)
          VALUES (new.rowid, new.name, new.manufacturer, new.description, new.how_to, new.best_practices, new.notes);
        END;
      `)

      // Populate initial FTS5 index from existing plugins
      this.db.exec(`
        INSERT INTO plugins_fts(rowid, name, manufacturer, description, how_to, best_practices, notes)
        SELECT rowid, name, manufacturer, description, how_to, best_practices, notes FROM plugins;
      `)
    }

    this.migrateV13()
  }

  private migrateV13(): void {
    // Check if presets_fts table exists
    const presetsFtsTable = this.db
      .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='presets_fts'")
      .all()

    if (presetsFtsTable.length === 0) {
      // Create FTS5 virtual table for presets
      this.db.exec(`
        CREATE VIRTUAL TABLE presets_fts USING fts5(
          name,
          notes,
          category,
          content='presets',
          content_rowid='rowid'
        );
      `)

      // Create triggers to keep presets_fts in sync with presets table
      this.db.exec(`
        -- Insert trigger
        CREATE TRIGGER presets_ai AFTER INSERT ON presets BEGIN
          INSERT INTO presets_fts(rowid, name, notes, category)
          VALUES (new.rowid, new.name, new.notes, new.category);
        END;

        -- Delete trigger
        CREATE TRIGGER presets_ad AFTER DELETE ON presets BEGIN
          INSERT INTO presets_fts(presets_fts, rowid, name, notes, category)
          VALUES ('delete', old.rowid, old.name, old.notes, old.category);
        END;

        -- Update trigger
        CREATE TRIGGER presets_au AFTER UPDATE ON presets BEGIN
          INSERT INTO presets_fts(presets_fts, rowid, name, notes, category)
          VALUES ('delete', old.rowid, old.name, old.notes, old.category);
          INSERT INTO presets_fts(rowid, name, notes, category)
          VALUES (new.rowid, new.name, new.notes, new.category);
        END;
      `)

      // Populate initial FTS5 index from existing presets
      this.db.exec(`
        INSERT INTO presets_fts(rowid, name, notes, category)
        SELECT rowid, name, notes, category FROM presets;
      `)
    }
  }

  public getDb(): Database.Database {
    return this.db
  }

  public upsertPlugin(plugin: Plugin): void {
    const stmt = this.db.prepare(`
      INSERT INTO plugins (id, name, path, format, manufacturer, version, is_bridged, category, factory_preset_path, user_preset_path, logo)
      VALUES (@id, @name, @path, @format, @manufacturer, @version, @is_bridged, @category, @factory_preset_path, @user_preset_path, @logo)
      ON CONFLICT(path) DO UPDATE SET
        name = excluded.name,
        format = excluded.format,
        manufacturer = excluded.manufacturer,
        version = excluded.version,
        is_bridged = excluded.is_bridged,
        category = COALESCE(excluded.category, plugins.category),
        factory_preset_path = COALESCE(excluded.factory_preset_path, plugins.factory_preset_path),
        user_preset_path = COALESCE(excluded.user_preset_path, plugins.user_preset_path),
        logo = COALESCE(excluded.logo, plugins.logo),
        scanned_at = CURRENT_TIMESTAMP
    `)

    // Ensure boolean is converted to 0/1 for SQLite
    const params = {
      ...plugin,
      is_bridged: plugin.is_bridged ? 1 : 0,
      category: plugin.category || null,
      factory_preset_path: plugin.factory_preset_path || null,
      user_preset_path: plugin.user_preset_paths?.[0] || null,
      logo: plugin.logo || null
    }

    stmt.run(params)
  }

  public getAllPlugins(): Plugin[] {
    const stmt = this.db.prepare('SELECT * FROM plugins ORDER BY name ASC')
    const plugins = stmt.all() as Record<string, unknown>[]

    return plugins.map((p) => {
      const row = p as Record<string, unknown>
      const tags = this.db
        .prepare(
          `
        SELECT t.name FROM tags t
        JOIN plugin_tags pt ON t.id = pt.tag_id
        WHERE pt.plugin_id = ?
      `
        )
        .all(row.id) as { name: string }[]

      const paths = this.db
        .prepare(
          `
        SELECT path, type FROM plugin_preset_paths
        WHERE plugin_id = ?
      `
        )
        .all(row.id) as { path: string; type: string }[]

      const factoryPath = paths.find((pp) => pp.type === 'factory')?.path
      const userPaths = paths.filter((pp) => pp.type === 'user').map((pp) => pp.path)

      return {
        ...(row as Partial<Plugin>),
        is_favorite: Boolean(row.is_favorite),
        is_bridged: Boolean(row.is_bridged),
        factory_preset_path: factoryPath || (row.factory_preset_path as string | undefined),
        user_preset_paths:
          userPaths.length > 0
            ? userPaths
            : row.user_preset_path
              ? [row.user_preset_path as string]
              : [],
        tags: tags.map((t) => t.name)
      } as Plugin
    })
  }

  public searchPlugins(query: string, limit: number = 50): Plugin[] {
    try {
      // Escape double quotes and wrap in quotes for literal phrase search
      const safeQuery = '"' + query.replace(/"/g, '""') + '"'

      const stmt = this.db.prepare(`
        SELECT
          p.*,
          bm25(plugins_fts, 10.0, 8.0, 5.0, 3.0, 3.0, 1.0) as rank
        FROM plugins p
        JOIN plugins_fts ON p.rowid = plugins_fts.rowid
        WHERE plugins_fts MATCH ?
        ORDER BY rank
        LIMIT ?
      `)

      const rows = stmt.all(safeQuery, limit) as Record<string, unknown>[]

      return rows.map((row) => {
        const tags = this.db
          .prepare(
            `
          SELECT t.name FROM tags t
          JOIN plugin_tags pt ON t.id = pt.tag_id
          WHERE pt.plugin_id = ?
        `
          )
          .all(row.id) as { name: string }[]

        const paths = this.db
          .prepare(
            `
          SELECT path, type FROM plugin_preset_paths
          WHERE plugin_id = ?
        `
          )
          .all(row.id) as { path: string; type: string }[]

        const factoryPath = paths.find((pp) => pp.type === 'factory')?.path
        const userPaths = paths.filter((pp) => pp.type === 'user').map((pp) => pp.path)

        return {
          ...(row as Partial<Plugin>),
          is_favorite: Boolean(row.is_favorite),
          is_bridged: Boolean(row.is_bridged),
          factory_preset_path: factoryPath || (row.factory_preset_path as string | undefined),
          user_preset_paths:
            userPaths.length > 0
              ? userPaths
              : row.user_preset_path
                ? [row.user_preset_path as string]
                : [],
          tags: tags.map((t) => t.name)
        } as Plugin
      })
    } catch (error) {
      console.error('FTS5 search error:', error)
      return []
    }
  }

  public getPluginById(id: string): Plugin | null {
    const stmt = this.db.prepare('SELECT * FROM plugins WHERE id = ?')
    const row = stmt.get(id) as Record<string, unknown>
    if (!row) return null

    const tags = this.db
      .prepare(
        `
      SELECT t.name FROM tags t
      JOIN plugin_tags pt ON t.id = pt.tag_id
      WHERE pt.plugin_id = ?
    `
      )
      .all(row.id) as { name: string }[]

    const paths = this.db
      .prepare(
        `
      SELECT path, type FROM plugin_preset_paths
      WHERE plugin_id = ?
    `
      )
      .all(row.id) as { path: string; type: string }[]

    const factoryPath = paths.find((pp) => pp.type === 'factory')?.path
    const userPaths = paths.filter((pp) => pp.type === 'user').map((pp) => pp.path)

    return {
      ...(row as Partial<Plugin>),
      is_favorite: Boolean(row.is_favorite),
      is_bridged: Boolean(row.is_bridged),
      factory_preset_path: factoryPath || (row.factory_preset_path as string | undefined),
      user_preset_paths:
        userPaths.length > 0
          ? userPaths
          : row.user_preset_path
            ? [row.user_preset_path as string]
            : [],
      tags: tags.map((t) => t.name)
    } as Plugin
  }

  public getPluginPresetPaths(pluginId: string): { path: string; type: string }[] {
    const stmt = this.db.prepare(`
      SELECT path, type FROM plugin_preset_paths
      WHERE plugin_id = ?
      ORDER BY type DESC, path ASC
    `)
    return stmt.all(pluginId) as { path: string; type: string }[]
  }

  public addPluginPresetPath(pluginId: string, path: string, type: 'factory' | 'user'): void {
    // If adding a factory path, we might want to replace the existing one
    // since the spec says "one optional Factory Library"
    if (type === 'factory') {
      this.db
        .prepare("DELETE FROM plugin_preset_paths WHERE plugin_id = ? AND type = 'factory'")
        .run(pluginId)
    }

    const stmt = this.db.prepare(`
      INSERT INTO plugin_preset_paths (id, plugin_id, path, type)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(plugin_id, path) DO UPDATE SET type = excluded.type
    `)
    stmt.run(uuidv4(), pluginId, path, type)
  }

  public removePluginPresetPath(pluginId: string, path: string): void {
    this.db
      .prepare('DELETE FROM plugin_preset_paths WHERE plugin_id = ? AND path = ?')
      .run(pluginId, path)
  }

  public updatePluginAnnotations(
    id: string,
    updates: {
      rating?: number
      notes?: string
      is_favorite?: boolean
      manufacturer?: string
      category?: string
      factory_preset_path?: string
      user_preset_path?: string
      logo?: string
    }
  ): void {
    const fields: string[] = []
    const params: Record<string, unknown> = { id }

    if (updates.rating !== undefined) {
      fields.push('rating = @rating')
      params.rating = updates.rating
    }
    if (updates.logo !== undefined) {
      fields.push('logo = @logo')
      params.logo = updates.logo
    }
    if (updates.notes !== undefined) {
      fields.push('notes = @notes')
      params.notes = updates.notes
    }
    if (updates.is_favorite !== undefined) {
      fields.push('is_favorite = @is_favorite')
      params.is_favorite = updates.is_favorite ? 1 : 0
    }
    if (updates.manufacturer !== undefined) {
      fields.push('manufacturer = @manufacturer')
      params.manufacturer = updates.manufacturer
    }
    if (updates.category !== undefined) {
      fields.push('category = @category')
      params.category = updates.category
    }
    if (updates.factory_preset_path !== undefined) {
      fields.push('factory_preset_path = @factory_preset_path')
      params.factory_preset_path = updates.factory_preset_path
    }
    if (updates.user_preset_path !== undefined) {
      fields.push('user_preset_path = @user_preset_path')
      params.user_preset_path = updates.user_preset_path
    }

    if (fields.length === 0) return

    const sql = `UPDATE plugins SET ${fields.join(', ')} WHERE id = @id`
    this.db.prepare(sql).run(params)
  }

  public updatePluginKnowledgeBase(
    id: string,
    updates: {
      description?: string
      how_to?: string
      best_practices?: string
    }
  ): void {
    const fields: string[] = []
    const values: (string | undefined)[] = []

    if (updates.description !== undefined) {
      fields.push('description = ?')
      values.push(updates.description)
    }
    if (updates.how_to !== undefined) {
      fields.push('how_to = ?')
      values.push(updates.how_to)
    }
    if (updates.best_practices !== undefined) {
      fields.push('best_practices = ?')
      values.push(updates.best_practices)
    }

    if (fields.length === 0) return

    const sql = `UPDATE plugins SET ${fields.join(', ')} WHERE id = ?`
    this.db.prepare(sql).run(...values, id)
  }

  public getAllManufacturers(): string[] {
    const rows = this.db
      .prepare(
        "SELECT DISTINCT manufacturer FROM plugins WHERE manufacturer IS NOT NULL AND manufacturer != 'Unknown' ORDER BY manufacturer ASC"
      )
      .all() as { manufacturer: string }[]
    return rows.map((r) => r.manufacturer)
  }

  public getAllTags(): { id: number; name: string }[] {
    return this.db.prepare('SELECT * FROM tags ORDER BY name ASC').all() as {
      id: number
      name: string
    }[]
  }

  public getPluginTags(pluginId: string): string[] {
    const rows = this.db
      .prepare(
        `
      SELECT t.name FROM tags t
      JOIN plugin_tags pt ON t.id = pt.tag_id
      WHERE pt.plugin_id = ?
      ORDER BY t.name ASC
    `
      )
      .all(pluginId) as { name: string }[]
    return rows.map((r) => r.name)
  }

  public addTag(name: string): number {
    const insert = this.db.prepare('INSERT OR IGNORE INTO tags (name) VALUES (?)')
    const info = insert.run(name)

    if (info.changes > 0) {
      return info.lastInsertRowid as number
    }

    const row = this.db.prepare('SELECT id FROM tags WHERE name = ?').get(name) as { id: number }
    return row.id
  }

  public addPluginTag(pluginId: string, tagName: string): void {
    const tagId = this.addTag(tagName)
    this.db
      .prepare('INSERT OR IGNORE INTO plugin_tags (plugin_id, tag_id) VALUES (?, ?)')
      .run(pluginId, tagId)
  }

  public removePluginTag(pluginId: string, tagName: string): void {
    const tag = this.db.prepare('SELECT id FROM tags WHERE name = ?').get(tagName) as
      | { id: number }
      | undefined
    if (!tag) return

    this.db
      .prepare('DELETE FROM plugin_tags WHERE plugin_id = ? AND tag_id = ?')
      .run(pluginId, tag.id)
  }

  public deleteTagGlobal(tagName: string): void {
    this.db.prepare('DELETE FROM tags WHERE name = ?').run(tagName)
  }

  // Preset Tags
  public getAllPresetTags(): { id: number; name: string }[] {
    return this.db
      .prepare(
        'SELECT DISTINCT t.* FROM tags t JOIN preset_tags pt ON t.id = pt.tag_id ORDER BY t.name ASC'
      )
      .all() as { id: number; name: string }[]
  }

  public addPresetTag(presetId: string, tagName: string): void {
    const tagId = this.addTag(tagName)
    this.db
      .prepare('INSERT OR IGNORE INTO preset_tags (preset_id, tag_id) VALUES (?, ?)')
      .run(presetId, tagId)
  }

  public removePresetTag(presetId: string, tagName: string): void {
    const tag = this.db.prepare('SELECT id FROM tags WHERE name = ?').get(tagName) as
      | { id: number }
      | undefined
    if (!tag) return
    this.db
      .prepare('DELETE FROM preset_tags WHERE preset_id = ? AND tag_id = ?')
      .run(presetId, tag.id)
  }

  public upsertPreset(preset: Preset): void {
    const stmt = this.db.prepare(`
      INSERT INTO presets (id, name, plugin_id, path, folder_path, content, category, rating, notes, author, version, is_favorite)
      VALUES (@id, @name, @plugin_id, @path, @folder_path, @content, @category, @rating, @notes, @author, @version, @is_favorite)
      ON CONFLICT(path) DO UPDATE SET
        name = excluded.name,
        plugin_id = excluded.plugin_id,
        folder_path = excluded.folder_path,
        content = excluded.content,
        category = COALESCE(excluded.category, presets.category),
        rating = COALESCE(excluded.rating, presets.rating),
        notes = COALESCE(excluded.notes, presets.notes),
        author = excluded.author,
        version = excluded.version,
        is_favorite = COALESCE(excluded.is_favorite, presets.is_favorite)
    `)

    const params = {
      ...preset,
      folder_path: preset.folder_path || null,
      content: preset.content || null,
      category: preset.category || null,
      rating: preset.rating !== undefined ? preset.rating : null,
      notes: preset.notes || null,
      author: preset.author || null,
      version: preset.version || null,
      is_favorite: preset.is_favorite ? 1 : 0
    }

    stmt.run(params)

    // Auto-associate with the plugin_id provided in the preset metadata
    if (preset.plugin_id) {
      this.associatePresetWithPlugin(preset.id, preset.plugin_id)
    }
  }

  public updatePresetAnnotations(
    id: string,
    updates: { rating?: number; notes?: string; is_favorite?: boolean; category?: string }
  ): void {
    const fields: string[] = []
    const params: Record<string, unknown> = { id }

    if (updates.rating !== undefined) {
      fields.push('rating = @rating')
      params.rating = updates.rating
    }
    if (updates.notes !== undefined) {
      fields.push('notes = @notes')
      params.notes = updates.notes
    }
    if (updates.is_favorite !== undefined) {
      fields.push('is_favorite = @is_favorite')
      params.is_favorite = updates.is_favorite ? 1 : 0
    }
    if (updates.category !== undefined) {
      fields.push('category = @category')
      params.category = updates.category
    }

    if (fields.length === 0) return

    const sql = `UPDATE presets SET ${fields.join(', ')} WHERE id = @id`
    this.db.prepare(sql).run(params)
  }

  public updatePresetPath(id: string, newPath: string, newFolderPath: string): void {
    const stmt = this.db.prepare('UPDATE presets SET path = ?, folder_path = ? WHERE id = ?')
    stmt.run(newPath, newFolderPath, id)
  }

  public associatePresetWithPlugin(presetId: string, pluginId: string): void {
    this.db
      .prepare('INSERT OR IGNORE INTO plugin_presets (preset_id, plugin_id) VALUES (?, ?)')
      .run(presetId, pluginId)
  }

  public disassociatePresetWithPlugin(presetId: string, pluginId: string): void {
    this.db
      .prepare('DELETE FROM plugin_presets WHERE preset_id = ? AND plugin_id = ?')
      .run(presetId, pluginId)
  }

  public getPresetsForPlugin(pluginId: string): Preset[] {
    const stmt = this.db.prepare(`
      SELECT p.* FROM presets p
      JOIN plugin_presets pp ON p.id = pp.preset_id
      WHERE pp.plugin_id = ?
      ORDER BY p.name ASC
    `)
    const rows = stmt.all(pluginId) as Record<string, unknown>[]
    return rows.map((r) => this.mapPreset(r))
  }

  public getPresetById(id: string): (Preset & { associated_plugin_ids: string[] }) | null {
    const row = this.db.prepare('SELECT * FROM presets WHERE id = ?').get(id) as
      | Record<string, unknown>
      | undefined
    if (!row) return null

    const associated = this.db
      .prepare('SELECT plugin_id FROM plugin_presets WHERE preset_id = ?')
      .all(row.id) as { plugin_id: string }[]
    return {
      ...this.mapPreset(row),
      associated_plugin_ids: associated.map((a) => a.plugin_id)
    }
  }

  public getAllPresets(): (Preset & { associated_plugin_ids: string[] })[] {
    const stmt = this.db.prepare('SELECT * FROM presets ORDER BY name ASC')
    const rows = stmt.all() as Record<string, unknown>[]
    return rows.map((r) => {
      const associated = this.db
        .prepare('SELECT plugin_id FROM plugin_presets WHERE preset_id = ?')
        .all(r.id) as { plugin_id: string }[]
      return {
        ...this.mapPreset(r),
        associated_plugin_ids: associated.map((a) => a.plugin_id)
      }
    })
  }

  public searchPresets(
    textQuery: string | null,
    tagFilters: string[],
    limit: number = 100
  ): Preset[] {
    // Case 1: No filters - return all presets
    if (!textQuery && tagFilters.length === 0) {
      return this.getAllPresets()
    }

    // Case 2: Text search only
    if (textQuery && tagFilters.length === 0) {
      const safeQuery = '"' + textQuery.replace(/"/g, '""') + '"'
      const stmt = this.db.prepare(`
        SELECT p.*, bm25(presets_fts) as rank
        FROM presets p
        JOIN presets_fts ON p.rowid = presets_fts.rowid
        WHERE presets_fts MATCH ?
        ORDER BY rank
        LIMIT ?
      `)
      return stmt.all(safeQuery, limit).map((r) => this.mapPreset(r as Record<string, unknown>))
    }

    // Case 3: Tag filtering only
    if (!textQuery && tagFilters.length > 0) {
      const placeholders = tagFilters.map(() => '?').join(',')
      const stmt = this.db.prepare(`
        SELECT p.* FROM presets p
        WHERE p.id IN (
          SELECT pt.preset_id FROM preset_tags pt
          JOIN tags t ON pt.tag_id = t.id
          WHERE t.name IN (${placeholders})
          GROUP BY pt.preset_id
          HAVING COUNT(DISTINCT t.id) = ?
        )
        ORDER BY p.name
        LIMIT ?
      `)
      return stmt
        .all(...tagFilters, tagFilters.length, limit)
        .map((r) => this.mapPreset(r as Record<string, unknown>))
    }

    // Case 4: Combined text + tag filtering (textQuery is guaranteed to be non-null here)
    if (!textQuery) {
      return []
    }
    const safeQuery = '"' + textQuery.replace(/"/g, '""') + '"'
    const placeholders = tagFilters.map(() => '?').join(',')
    const stmt = this.db.prepare(`
      SELECT p.*, bm25(presets_fts) as rank
      FROM presets p
      JOIN presets_fts ON p.rowid = presets_fts.rowid
      WHERE presets_fts MATCH ?
        AND p.id IN (
          SELECT pt.preset_id FROM preset_tags pt
          JOIN tags t ON pt.tag_id = t.id
          WHERE t.name IN (${placeholders})
          GROUP BY pt.preset_id
          HAVING COUNT(DISTINCT t.id) = ?
        )
      ORDER BY rank
      LIMIT ?
    `)
    return stmt
      .all(safeQuery, ...tagFilters, tagFilters.length, limit)
      .map((r) => this.mapPreset(r as Record<string, unknown>))
  }

  public deleteOrphanedPresets(pluginId: string, rootPath: string, currentPaths: string[]): void {
    const rows = this.db
      .prepare('SELECT id, path FROM presets WHERE plugin_id = ?')
      .all(pluginId) as { id: string; path: string }[]

    const rootPathNormalized = path.normalize(rootPath)
    const toDelete = rows.filter((r) => {
      const normalizedPath = path.normalize(r.path)
      return normalizedPath.startsWith(rootPathNormalized) && !currentPaths.includes(r.path)
    })

    if (toDelete.length > 0) {
      const deleteStmt = this.db.prepare('DELETE FROM presets WHERE id = ?')
      const deleteMany = this.db.transaction((ids) => {
        for (const id of ids) deleteStmt.run(id)
      })
      deleteMany(toDelete.map((r) => r.id))
    }
  }

  private mapPreset(row: Record<string, unknown>): Preset {
    const tags = this.db
      .prepare(
        `
      SELECT t.name FROM tags t
      JOIN preset_tags pt ON t.id = pt.tag_id
      WHERE pt.preset_id = ?
    `
      )
      .all(row.id) as { name: string }[]

    return {
      ...(row as Partial<Preset>),
      is_favorite: Boolean(row.is_favorite),
      tags: tags.map((t) => t.name)
    } as Preset
  }

  // Session Management
  public createSession(
    name: string,
    projectName?: string,
    date?: string,
    description?: string,
    projectId?: string,
    sessionType?: SessionType
  ): Session {
    const id = uuidv4()
    const sessionDate = date || new Date().toISOString().split('T')[0]

    const stmt = this.db.prepare(`
      INSERT INTO sessions (id, name, project_name, project_id, description, date, session_type, is_active)
      VALUES (?, ?, ?, ?, ?, ?, ?, 0)
    `)

    stmt.run(
      id,
      name,
      projectName || null,
      projectId || null,
      description || null,
      sessionDate,
      sessionType || null
    )

    return this.getSessionById(id)!
  }

  public getSessionById(id: string): Session | null {
    const stmt = this.db.prepare('SELECT * FROM sessions WHERE id = ?')
    return stmt.get(id) as Session | null
  }

  public getAllSessions(limit: number = 50): Session[] {
    const stmt = this.db.prepare(`
      SELECT * FROM sessions
      ORDER BY date DESC, created_at DESC
      LIMIT ?
    `)
    return stmt.all(limit) as Session[]
  }

  public getSessionWithPlugins(sessionId: string): SessionWithPlugins | null {
    const session = this.getSessionById(sessionId)
    if (!session) return null

    const pluginStmt = this.db.prepare(`
      SELECT p.*, sp.added_at, sp.notes as session_notes
      FROM plugins p
      JOIN session_plugins sp ON p.id = sp.plugin_id
      WHERE sp.session_id = ?
      ORDER BY sp.added_at ASC
    `)

    const plugins = pluginStmt.all(sessionId) as Plugin[]

    // Add tags
    const tags = this.getSessionTags(sessionId)

    return { ...session, plugins, tags }
  }

  public addPluginToSession(sessionId: string, pluginId: string, notes?: string): void {
    const id = uuidv4()
    const stmt = this.db.prepare(`
      INSERT INTO session_plugins (id, session_id, plugin_id, notes)
      VALUES (?, ?, ?, ?)
    `)

    stmt.run(id, sessionId, pluginId, notes || null)

    // Update session updated_at
    this.db
      .prepare('UPDATE sessions SET updated_at = CURRENT_TIMESTAMP WHERE id = ?')
      .run(sessionId)
  }

  public removePluginFromSession(sessionId: string, pluginId: string): void {
    const stmt = this.db.prepare(`
      DELETE FROM session_plugins
      WHERE session_id = ? AND plugin_id = ?
    `)

    stmt.run(sessionId, pluginId)

    // Update session updated_at
    this.db
      .prepare('UPDATE sessions SET updated_at = CURRENT_TIMESTAMP WHERE id = ?')
      .run(sessionId)
  }

  public updateSession(id: string, updates: Partial<Omit<Session, 'id' | 'created_at'>>): void {
    const fields: string[] = []
    const values: any[] = []

    if (updates.name !== undefined) {
      fields.push('name = ?')
      values.push(updates.name)
    }
    if (updates.project_name !== undefined) {
      fields.push('project_name = ?')
      values.push(updates.project_name)
    }
    if (updates.description !== undefined) {
      fields.push('description = ?')
      values.push(updates.description)
    }
    if (updates.date !== undefined) {
      fields.push('date = ?')
      values.push(updates.date)
    }
    if (updates.is_active !== undefined) {
      fields.push('is_active = ?')
      values.push(updates.is_active)
    }

    fields.push('updated_at = CURRENT_TIMESTAMP')
    values.push(id)

    const sql = `UPDATE sessions SET ${fields.join(', ')} WHERE id = ?`
    this.db.prepare(sql).run(...values)
  }

  public deleteSession(id: string): void {
    // CASCADE will handle session_plugins deletion
    this.db.prepare('DELETE FROM sessions WHERE id = ?').run(id)
  }

  // Project Management
  public createProject(name: string, description?: string, color?: string): Project {
    const id = uuidv4()
    const stmt = this.db.prepare(`
      INSERT INTO projects (id, name, description, color)
      VALUES (?, ?, ?, ?)
    `)

    stmt.run(id, name, description || null, color || '#10b981')

    return this.getProjectById(id)!
  }

  public getProjectById(id: string): Project | null {
    const stmt = this.db.prepare('SELECT * FROM projects WHERE id = ?')
    return stmt.get(id) as Project | null
  }

  public getAllProjects(includeArchived: boolean = false): Project[] {
    const sql = includeArchived
      ? 'SELECT * FROM projects ORDER BY name COLLATE NOCASE ASC'
      : 'SELECT * FROM projects WHERE is_archived = 0 ORDER BY name COLLATE NOCASE ASC'

    return this.db.prepare(sql).all() as Project[]
  }

  public getProjectWithStats(projectId: string): ProjectWithStats | null {
    const project = this.getProjectById(projectId)
    if (!project) return null

    const stats = this.db
      .prepare(
        `
      SELECT
        COUNT(*) as session_count,
        COALESCE(SUM(duration_seconds), 0) as total_duration_seconds,
        MAX(date) as last_session_date
      FROM sessions
      WHERE project_id = ?
    `
      )
      .get(projectId) as {
      session_count: number
      total_duration_seconds: number
      last_session_date: string | null
    }

    return { ...project, ...stats }
  }

  public getAllProjectsWithStats(includeArchived: boolean = false): ProjectWithStats[] {
    const projects = this.getAllProjects(includeArchived)

    return projects.map((project) => {
      const stats = this.db
        .prepare(
          `
        SELECT
          COUNT(*) as session_count,
          COALESCE(SUM(duration_seconds), 0) as total_duration_seconds,
          MAX(date) as last_session_date
        FROM sessions
        WHERE project_id = ?
      `
        )
        .get(project.id) as {
        session_count: number
        total_duration_seconds: number
        last_session_date: string | null
      }

      return { ...project, ...stats }
    })
  }

  public updateProject(id: string, updates: Partial<Omit<Project, 'id' | 'created_at'>>): void {
    const fields: string[] = []
    const values: any[] = []

    if (updates.name !== undefined) {
      fields.push('name = ?')
      values.push(updates.name)
    }
    if (updates.description !== undefined) {
      fields.push('description = ?')
      values.push(updates.description)
    }
    if (updates.color !== undefined) {
      fields.push('color = ?')
      values.push(updates.color)
    }
    if (updates.is_archived !== undefined) {
      fields.push('is_archived = ?')
      values.push(updates.is_archived)
    }

    fields.push('updated_at = CURRENT_TIMESTAMP')
    values.push(id)

    const sql = `UPDATE projects SET ${fields.join(', ')} WHERE id = ?`
    this.db.prepare(sql).run(...values)
  }

  public deleteProject(id: string): void {
    // ON DELETE SET NULL will orphan sessions (they won't be deleted)
    this.db.prepare('DELETE FROM projects WHERE id = ?').run(id)
  }

  public archiveProject(id: string): void {
    this.updateProject(id, { is_archived: 1 })
  }

  public unarchiveProject(id: string): void {
    this.updateProject(id, { is_archived: 0 })
  }

  public getSessionsByProject(projectId: string): Session[] {
    const stmt = this.db.prepare(`
      SELECT * FROM sessions
      WHERE project_id = ?
      ORDER BY date DESC, created_at DESC
    `)
    return stmt.all(projectId) as Session[]
  }

  // Enhanced Session Methods
  public startSession(
    name: string,
    sessionType?: SessionType,
    projectId?: string,
    description?: string
  ): Session {
    // Stop any currently active session first
    const activeSession = this.getActiveSession()
    if (activeSession) {
      this.stopSession(activeSession.id)
    }

    const id = uuidv4()
    const now = new Date().toISOString()
    const today = now.split('T')[0]

    const stmt = this.db.prepare(`
      INSERT INTO sessions (id, name, date, session_type, project_id, description, started_at, is_active)
      VALUES (?, ?, ?, ?, ?, ?, ?, 1)
    `)

    stmt.run(id, name, today, sessionType || null, projectId || null, description || null, now)

    return this.getSessionById(id)!
  }

  public stopSession(sessionId: string): Session | null {
    const session = this.getSessionById(sessionId)
    if (!session || !session.started_at) return null

    const endedAt = new Date().toISOString()
    const startedAt = new Date(session.started_at)
    const durationSeconds = Math.floor((new Date(endedAt).getTime() - startedAt.getTime()) / 1000)

    this.db
      .prepare(
        `
      UPDATE sessions
      SET ended_at = ?, duration_seconds = ?, is_active = 0, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `
      )
      .run(endedAt, durationSeconds, sessionId)

    return this.getSessionById(sessionId)
  }

  public getActiveSession(): Session | null {
    const stmt = this.db.prepare('SELECT * FROM sessions WHERE is_active = 1 LIMIT 1')
    return stmt.get() as Session | null
  }

  public getSessionsByType(sessionType: SessionType): Session[] {
    const stmt = this.db.prepare(`
      SELECT * FROM sessions
      WHERE session_type = ?
      ORDER BY date DESC, created_at DESC
    `)
    return stmt.all(sessionType) as Session[]
  }

  public getSessionTypeStats(): SessionTypeStats[] {
    const stmt = this.db.prepare(`
      SELECT
        session_type,
        COUNT(*) as count,
        COALESCE(SUM(duration_seconds), 0) as total_seconds,
        COALESCE(AVG(duration_seconds), 0) as avg_seconds
      FROM sessions
      WHERE session_type IS NOT NULL
      GROUP BY session_type
      ORDER BY total_seconds DESC
    `)
    return stmt.all() as SessionTypeStats[]
  }

  // Session Tagging
  public addSessionTag(sessionId: string, tagName: string): void {
    // Get or create tag
    let tag = this.db.prepare('SELECT * FROM tags WHERE name = ?').get(tagName) as
      | { id: number; name: string }
      | undefined

    if (!tag) {
      this.db.prepare('INSERT INTO tags (name) VALUES (?)').run(tagName)
      tag = this.db.prepare('SELECT * FROM tags WHERE name = ?').get(tagName) as {
        id: number
        name: string
      }
    }

    // Add to session_tags (ignore if already exists)
    this.db
      .prepare(
        `
      INSERT OR IGNORE INTO session_tags (session_id, tag_id)
      VALUES (?, ?)
    `
      )
      .run(sessionId, tag.id)

    // Update session updated_at
    this.db
      .prepare('UPDATE sessions SET updated_at = CURRENT_TIMESTAMP WHERE id = ?')
      .run(sessionId)
  }

  public removeSessionTag(sessionId: string, tagName: string): void {
    const tag = this.db.prepare('SELECT id FROM tags WHERE name = ?').get(tagName) as
      | { id: number }
      | undefined

    if (tag) {
      this.db
        .prepare(
          `
        DELETE FROM session_tags
        WHERE session_id = ? AND tag_id = ?
      `
        )
        .run(sessionId, tag.id)

      // Update session updated_at
      this.db
        .prepare('UPDATE sessions SET updated_at = CURRENT_TIMESTAMP WHERE id = ?')
        .run(sessionId)
    }
  }

  public getSessionTags(sessionId: string): string[] {
    const tags = this.db
      .prepare(
        `
      SELECT t.name
      FROM tags t
      JOIN session_tags st ON t.id = st.tag_id
      WHERE st.session_id = ?
      ORDER BY t.name
    `
      )
      .all(sessionId) as { name: string }[]

    return tags.map((t) => t.name)
  }

  public getAllSessionTags(): string[] {
    const tags = this.db
      .prepare(
        `
      SELECT DISTINCT t.name
      FROM tags t
      JOIN session_tags st ON t.id = st.tag_id
      ORDER BY t.name
    `
      )
      .all() as { name: string }[]

    return tags.map((t) => t.name)
  }

  // Analytics Methods

  public getAnalyticsSummary(): AnalyticsSummary {
    // This Week (last 7 days)
    const thisWeek = this.db
      .prepare(
        `
      SELECT
        COUNT(*) as sessionCount,
        COALESCE(SUM(duration_seconds), 0) as totalDuration
      FROM sessions
      WHERE date >= date('now', '-7 days')
    `
      )
      .get() as { sessionCount: number; totalDuration: number }

    // This Month (last 30 days)
    const thisMonth = this.db
      .prepare(
        `
      SELECT
        COUNT(*) as sessionCount,
        COALESCE(SUM(duration_seconds), 0) as totalDuration
      FROM sessions
      WHERE date >= date('now', '-30 days')
    `
      )
      .get() as { sessionCount: number; totalDuration: number }

    // All Time
    const allTime = this.db
      .prepare(
        `
      SELECT
        COUNT(*) as sessionCount,
        COALESCE(SUM(duration_seconds), 0) as totalDuration
      FROM sessions
    `
      )
      .get() as { sessionCount: number; totalDuration: number }

    return { thisWeek, thisMonth, allTime }
  }

  public getTimeBySessionType(): SessionTypeBreakdown[] {
    const results = this.db
      .prepare(
        `
      SELECT
        session_type as sessionType,
        COUNT(*) as sessionCount,
        COALESCE(SUM(duration_seconds), 0) as totalDuration
      FROM sessions
      WHERE session_type IS NOT NULL
      GROUP BY session_type
      ORDER BY totalDuration DESC
    `
      )
      .all() as SessionTypeBreakdown[]

    return results
  }

  public getTimeByProject(): ProjectBreakdown[] {
    const results = this.db
      .prepare(
        `
      SELECT
        s.project_id as projectId,
        COALESCE(p.name, 'Ungrouped') as projectName,
        COALESCE(p.color, '#6b7280') as projectColor,
        COUNT(*) as sessionCount,
        COALESCE(SUM(s.duration_seconds), 0) as totalDuration
      FROM sessions s
      LEFT JOIN projects p ON s.project_id = p.id
      GROUP BY s.project_id
      ORDER BY totalDuration DESC
    `
      )
      .all() as ProjectBreakdown[]

    return results
  }

  public getSessionDurationStats(): DurationStats {
    const stats = this.db
      .prepare(
        `
      SELECT
        COALESCE(AVG(duration_seconds), 0) as averageDuration,
        COALESCE(MIN(duration_seconds), 0) as minDuration,
        COALESCE(MAX(duration_seconds), 0) as maxDuration,
        COUNT(*) as totalSessions
      FROM sessions
      WHERE duration_seconds IS NOT NULL AND duration_seconds > 0
    `
      )
      .get() as DurationStats

    return stats
  }

  public getMostUsedPlugins(limit: number = 10): PluginUsage[] {
    const results = this.db
      .prepare(
        `
      SELECT
        p.id as pluginId,
        p.name as pluginName,
        COUNT(DISTINCT sp.session_id) as usageCount,
        COALESCE(SUM(s.duration_seconds), 0) as totalSessionDuration
      FROM session_plugins sp
      JOIN plugins p ON sp.plugin_id = p.id
      JOIN sessions s ON sp.session_id = s.id
      GROUP BY p.id
      ORDER BY usageCount DESC
      LIMIT ?
    `
      )
      .all(limit) as PluginUsage[]

    return results
  }

  public getPluginsByLastUsed(monthsAgo: number = 6): PluginWithLastUsed[] {
    const results = this.db
      .prepare(
        `
      SELECT
        p.*,
        MAX(s.date) as lastUsedDate,
        CASE
          WHEN MAX(s.date) IS NULL THEN NULL
          ELSE CAST((julianday('now') - julianday(MAX(s.date))) / 30.44 AS INTEGER)
        END as monthsSinceUse
      FROM plugins p
      LEFT JOIN session_plugins sp ON p.id = sp.plugin_id
      LEFT JOIN sessions s ON sp.session_id = s.id
      GROUP BY p.id
      HAVING MAX(s.date) < date('now', '-' || ? || ' months')
         OR MAX(s.date) IS NULL
      ORDER BY lastUsedDate ASC NULLS FIRST
    `
      )
      .all(monthsAgo) as PluginWithLastUsed[]

    return results
  }

  public getVendorStatistics(): VendorStats[] {
    const results = this.db
      .prepare(
        `
      SELECT
        p.manufacturer as vendor,
        COUNT(DISTINCT p.id) as pluginCount,
        COUNT(DISTINCT sp.session_id) as sessionCount,
        MAX(s.date) as lastUsed
      FROM plugins p
      LEFT JOIN session_plugins sp ON p.id = sp.plugin_id
      LEFT JOIN sessions s ON sp.session_id = s.id
      WHERE p.manufacturer IS NOT NULL AND p.manufacturer != ''
      GROUP BY p.manufacturer
      ORDER BY sessionCount DESC
    `
      )
      .all() as VendorStats[]

    return results
  }
}
