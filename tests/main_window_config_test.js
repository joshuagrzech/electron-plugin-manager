
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const mainIndexPath = path.join(__dirname, '../src/main/index.ts');

describe('Main Process Window Config', () => {
  it('should have minWidth and minHeight configured', () => {
    const content = fs.readFileSync(mainIndexPath, 'utf8');
    
    // We expect minWidth: 800 and minHeight: 600
    assert.ok(content.includes('minWidth: 800'), 'Should have minWidth: 800');
    assert.ok(content.includes('minHeight: 600'), 'Should have minHeight: 600');
  });
});
