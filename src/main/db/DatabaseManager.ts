import Database from 'better-sqlite3'
import { app } from 'electron'
import path from 'path'
import { v4 as uuidv4 } from 'uuid'
import { Plugin, Preset } from '../../shared/types'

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
        if (updates.notes !== undefined) {      fields.push('notes = @notes')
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
}
