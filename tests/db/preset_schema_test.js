const { describe, it, before } = require('node:test');
const assert = require('node:assert');
const path = require('path');
const fs = require('fs');

// Mock electron
const mockElectron = {
  app: {
    getPath: () => '/tmp'
  }
};
require.cache[require.resolve('electron')] = {
  exports: mockElectron
};

const { DatabaseManager } = require('../../src/main/db/DatabaseManager');

describe('Preset Database Schema', () => {
  let dbManager;
  let db;

  before(() => {
    dbManager = new DatabaseManager(':memory:');
    db = dbManager.getDb();
  });

  it('should have a presets table', () => {
    const tableInfo = db.prepare("PRAGMA table_info(presets)").all();
    assert.ok(tableInfo.length > 0, 'Presets table should exist');
    
    const columnNames = tableInfo.map(c => c.name);
    assert.ok(columnNames.includes('id'));
    assert.ok(columnNames.includes('name'));
    assert.ok(columnNames.includes('plugin_id'));
    assert.ok(columnNames.includes('path'));
    assert.ok(columnNames.includes('content'));
    assert.ok(columnNames.includes('category'));
    assert.ok(columnNames.includes('rating'));
    assert.ok(columnNames.includes('notes'));
    assert.ok(columnNames.includes('author'));
    assert.ok(columnNames.includes('version'));
  });

  it('should have a preset_tags table', () => {
    const tableInfo = db.prepare("PRAGMA table_info(preset_tags)").all();
    assert.ok(tableInfo.length > 0, 'preset_tags table should exist');
    
    const columnNames = tableInfo.map(c => c.name);
    assert.ok(columnNames.includes('preset_id'));
    assert.ok(columnNames.includes('tag_id'));
  });

  it('should have indexes for performance', () => {
    const indexes = db.prepare("SELECT name FROM sqlite_master WHERE type='index' AND tbl_name='presets'").all();
    const indexNames = indexes.map(i => i.name);
    
    assert.ok(indexNames.includes('idx_presets_name'), 'Index on name should exist');
    assert.ok(indexNames.includes('idx_presets_plugin_id'), 'Index on plugin_id should exist');
    assert.ok(indexNames.includes('idx_presets_category'), 'Index on category should exist');
  });
});
