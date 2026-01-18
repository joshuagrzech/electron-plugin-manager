const Database = require('better-sqlite3');
const assert = require('assert');

const TEST_DB_PATH = ':memory:';

// We will replicate the logic we expect in DatabaseManager
// Ideally we would import DatabaseManager, but as discussed, we are mocking the logic 
// to verify the SQL and behavior before implementing the class methods.
// OR we can try to test the SQL logic directly.

function testCrudAnnotations() {
  console.log('TEST: CRUD for Annotations');

  try {
    const db = new Database(TEST_DB_PATH);
    
    // Setup Schema (same as migration)
    db.exec(`
      CREATE TABLE IF NOT EXISTS plugins (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        path TEXT UNIQUE NOT NULL,
        format TEXT NOT NULL,
        manufacturer TEXT,
        version TEXT,
        scanned_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        rating INTEGER CHECK (rating >= 0 AND rating <= 5),
        notes TEXT,
        is_favorite INTEGER DEFAULT 0
      );
      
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
    `);

    // Insert Dummy Plugin
    const pluginId = 'test-plugin-1';
    db.prepare(`
      INSERT INTO plugins (id, name, path, format, manufacturer, version)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(pluginId, 'Test Plugin', '/path/to/test', 'VST3', 'TestManu', '1.0.0');

    // TEST 1: Update Annotations (Rating, Notes, Favorite)
    console.log('Testing updatePluginAnnotations logic...');
    
    const updateSql = `
      UPDATE plugins 
      SET rating = @rating, notes = @notes, is_favorite = @is_favorite
      WHERE id = @id
    `;
    
    const updates = {
      id: pluginId,
      rating: 4,
      notes: 'Great bass sound',
      is_favorite: 1
    };
    
    db.prepare(updateSql).run(updates);
    
    // Verify
    const plugin = db.prepare('SELECT * FROM plugins WHERE id = ?').get(pluginId);
    assert.strictEqual(plugin.rating, 4);
    assert.strictEqual(plugin.notes, 'Great bass sound');
    assert.strictEqual(plugin.is_favorite, 1);
    
    // TEST 2: Tags Management
    console.log('Testing Tags Logic...');
    
    // Add Tag
    const tagName = 'Bass';
    // Logic: Insert tag if not exists, return id
    db.prepare('INSERT OR IGNORE INTO tags (name) VALUES (?)').run(tagName);
    const tag = db.prepare('SELECT id FROM tags WHERE name = ?').get(tagName);
    assert(tag, 'Tag should exist');
    
    // Link Tag to Plugin
    db.prepare('INSERT OR IGNORE INTO plugin_tags (plugin_id, tag_id) VALUES (?, ?)').run(pluginId, tag.id);
    
    // Verify Link
    const linkedTags = db.prepare(`
      SELECT t.name FROM tags t
      JOIN plugin_tags pt ON t.id = pt.tag_id
      WHERE pt.plugin_id = ?
    `).all(pluginId);
    
    assert.strictEqual(linkedTags.length, 1);
    assert.strictEqual(linkedTags[0].name, 'Bass');
    
    console.log('PASS: Annotation CRUD logic verified.');
    db.close();
    process.exit(0);

  } catch (error) {
    console.error(`FAIL: ${error.message}`);
    process.exit(1);
  }
}

testCrudAnnotations();
