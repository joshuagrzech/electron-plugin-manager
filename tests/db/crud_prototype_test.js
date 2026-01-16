const Database = require('better-sqlite3');
const assert = require('assert');

const TEST_DB_PATH = ':memory:';

function testCRUD() {
  console.log('TEST: Plugin CRUD Operations');

  try {
    const db = new Database(TEST_DB_PATH);
    
    // Setup Schema (manually for now, mirroring DatabaseManager)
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

    // --- TEST: addPlugin (Simulated) ---
    const insertStmt = db.prepare(`
      INSERT INTO plugins (id, name, path, format, manufacturer, version)
      VALUES (@id, @name, @path, @format, @manufacturer, @version)
      ON CONFLICT(path) DO UPDATE SET
        name = excluded.name,
        format = excluded.format,
        manufacturer = excluded.manufacturer,
        version = excluded.version,
        scanned_at = CURRENT_TIMESTAMP
    `);

    const plugin1 = {
      id: 'uuid-1',
      name: 'Synth A',
      path: '/vst/SynthA.vst3',
      format: 'VST3',
      manufacturer: 'AudioCo',
      version: '1.0.0'
    };

    insertStmt.run(plugin1);

    // --- TEST: getAllPlugins (Simulated) ---
    const getAllStmt = db.prepare('SELECT * FROM plugins ORDER BY name ASC');
    const plugins = getAllStmt.all();

    if (plugins.length !== 1) {
      throw new Error(`Expected 1 plugin, found ${plugins.length}`);
    }

    if (plugins[0].name !== 'Synth A') {
      throw new Error(`Expected name 'Synth A', found '${plugins[0].name}'`);
    }

    // --- TEST: Update on Conflict ---
    const plugin1Update = {
      ...plugin1,
      version: '1.0.1'
    };
    insertStmt.run(plugin1Update);

    const updatedPlugins = getAllStmt.all();
    if (updatedPlugins.length !== 1) {
      throw new Error('Duplicate entry created instead of update');
    }
    if (updatedPlugins[0].version !== '1.0.1') {
      throw new Error(`Expected version '1.0.1', found '${updatedPlugins[0].version}'`);
    }

    console.log('PASS: CRUD operations logic verified');
    db.close();
    process.exit(0);

  } catch (error) {
    console.error(`FAIL: ${error.message}`);
    process.exit(1);
  }
}

testCRUD();
