
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const COMPONENT_PATH = path.resolve(__dirname, '../../src/renderer/src/components/YabridgeSettings.tsx');

describe('YabridgeSettings Component', () => {
  it('should exist', () => {
    assert.ok(fs.existsSync(COMPONENT_PATH), 'Component file should exist');
  });
  
  it('should use useYabridgeStore', () => {
    const content = fs.readFileSync(COMPONENT_PATH, 'utf8');
    assert.ok(content.includes('useYabridgeStore'), 'Should use store');
  });
});
