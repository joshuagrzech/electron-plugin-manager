const Database = require('better-sqlite3');
const assert = require('assert');

const TEST_DB_PATH = ':memory:';

function testMigration() {
  console.log('TEST: Database Schema Enrichment (Migration to v2)');

  try {
    const db = new Database(TEST_DB_PATH);

    // 1. Setup Initial Schema (v1)
    db.exec(`
      CREATE TABLE IF NOT EXISTS plugins (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        path TEXT UNIQUE NOT NULL,
        format TEXT NOT NULL,
        manufacturer TEXT,
        version TEXT,
        scanned_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 2. Apply Migration (v2) - This is what we are testing
    console.log('Applying migration...');
    
    // Add columns to plugins table
    // SQLite doesn't support adding multiple columns in one ALTER TABLE statement in older versions, 
    // but better-sqlite3 bundles a recent version.
    // However, standard SQL often requires separate statements for safety.
    
    const migrationSql = `
      ALTER TABLE plugins ADD COLUMN rating INTEGER CHECK (rating >= 0 AND rating <= 5);
      ALTER TABLE plugins ADD COLUMN notes TEXT;
      ALTER TABLE plugins ADD COLUMN is_favorite INTEGER DEFAULT 0; -- SQLite uses 0/1 for boolean

      CREATE TABLE IF NOT EXISTS tags (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT UNIQUE NOT NULL
      );

      CREATE TABLE IF NOT EXISTS plugin_tags (
        plugin_id TEXT NOT NULL,
        tag_id INTEGER NOT NULL,
        PRIMARY KEY (plugin_id, tag_id),
        FOREIGN KEY (plugin_id) REFERENCES plugins(id) ON DELETE CASCADE,
        FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
      );
    `;

    db.exec(migrationSql);

    // 3. Verify Schema
    
    // Check 'plugins' columns
    const columns = db.prepare("PRAGMA table_info(plugins)").all();
    const columnNames = columns.map(c => c.name);
    
    assert(columnNames.includes('rating'), 'Missing column: rating');
    assert(columnNames.includes('notes'), 'Missing column: notes');
    assert(columnNames.includes('is_favorite'), 'Missing column: is_favorite');
    
    // Check 'tags' table
    const tagsTable = db.prepare("PRAGMA table_info(tags)").all();
    assert(tagsTable.length > 0, 'Table tags not found');
    
    // Check 'plugin_tags' table
    const pluginTagsTable = db.prepare("PRAGMA table_info(plugin_tags)").all();
    assert(pluginTagsTable.length > 0, 'Table plugin_tags not found');

    console.log('PASS: Migration applied successfully and schema is correct.');
    db.close();
    process.exit(0);

  } catch (error) {
    console.error(`FAIL: ${error.message}`);
    console.error(error.stack);
    process.exit(1);
  }
}

testMigration();
