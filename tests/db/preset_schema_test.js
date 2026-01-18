const { describe, it, before, beforeEach } = require('node:test');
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

  describe('Preset Persistence', () => {
    const testPlugin = {
      id: 'plugin-1',
      name: 'Test Plugin',
      path: '/path/to/plugin.vst3',
      format: 'VST3',
      manufacturer: 'Test Co',
      version: '1.0.0',
      is_bridged: 0
    };

    const testPreset = {
      id: 'preset-1',
      name: 'Test Preset',
      plugin_id: 'plugin-1',
      path: '/path/to/preset.json',
      content: '{"key": "val"}',
      category: 'Lead',
      rating: 5,
      notes: 'Cool sound',
      author: 'Tester',
      version: '1.0.0'
    };

    before(() => {
      // Satisfy foreign key constraint
      dbManager.upsertPlugin(testPlugin);
    });

    beforeEach(() => {
      db.prepare('DELETE FROM presets').run();
    });

    it('should upsert a preset', () => {
      dbManager.upsertPreset(testPreset);
      const presets = dbManager.getAllPresets();
      assert.strictEqual(presets.length, 1);
      assert.strictEqual(presets[0].name, 'Test Preset');
      assert.strictEqual(presets[0].rating, 5);
    });

    it('should get presets for a specific plugin', () => {
      dbManager.upsertPreset(testPreset);
      dbManager.upsertPreset({
        ...testPreset,
        id: 'preset-2',
        name: 'Another Preset',
        path: '/path/to/another.json'
      });
      
      const presets = dbManager.getPresetsForPlugin('plugin-1');
      assert.strictEqual(presets.length, 2);
    });

    it('should update on conflict (path)', () => {
      dbManager.upsertPreset(testPreset);
      dbManager.upsertPreset({
        ...testPreset,
        name: 'Updated Name',
        rating: 4
      });
      
      const presets = dbManager.getAllPresets();
      assert.strictEqual(presets.length, 1);
      assert.strictEqual(presets[0].name, 'Updated Name');
      assert.strictEqual(presets[0].rating, 4);
    });
  });
});
