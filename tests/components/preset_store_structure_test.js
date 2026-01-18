
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const STORE_PATH = path.resolve(__dirname, '../../src/renderer/src/store/usePresetStore.ts');

describe('Preset Store Structure', () => {
  it('should exist', () => {
    assert.ok(fs.existsSync(STORE_PATH), 'Store file should exist');
  });

  it('should define state and actions', () => {
    const content = fs.readFileSync(STORE_PATH, 'utf8');
    assert.ok(content.includes('presets: Preset[]'), 'Should have presets state');
    assert.ok(content.includes('loadPresets:'), 'Should have loadPresets action');
    assert.ok(content.includes('scanPresets:'), 'Should have scanPresets action');
    assert.ok(content.includes('updatePreset:'), 'Should have updatePreset action');
  });
});
