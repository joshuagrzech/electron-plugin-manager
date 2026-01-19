
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const projectRoot = path.resolve(__dirname, '../../');
const componentPath = path.join(projectRoot, 'src/renderer/src/components/CommandPalette.tsx');

console.log('Testing CommandPalette Glass Styling & Modes (Red Phase)...');

try {
  const content = fs.readFileSync(componentPath, 'utf8');

  // 1. Verify Glass Styling
  // Should use slate-900/XX or similar dark transparent bg
  const hasGlassBg = content.includes('bg-slate-900') || content.includes('backdrop-blur');
  assert.ok(hasGlassBg, 'CommandPalette should use glass background styles');

  // 2. Verify App Store Integration
  assert.ok(content.includes('useAppStore'), 'CommandPalette should use useAppStore');

  // 3. Verify Mode Switching Options
  assert.ok(content.includes('Find a Sound'), 'Should include "Find a Sound" option');
  assert.ok(content.includes('Maintenance'), 'Should include "Maintenance" option');

  // 4. Verify Plugins Search
  assert.ok(content.includes('plugins.map'), 'Should map over plugins for search results');

  console.log('✅ CommandPalette Glass test passed');
} catch (error) {
  console.error('❌ CommandPalette Glass test failed:', error.message);
  process.exit(1);
}
