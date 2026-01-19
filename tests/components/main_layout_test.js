
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const projectRoot = path.resolve(__dirname, '../../');
const layoutPath = path.join(projectRoot, 'src/renderer/src/components/MainLayout.tsx');

console.log('Testing MainLayout Component (Red Phase)...');

try {
  assert.ok(fs.existsSync(layoutPath), 'MainLayout.tsx should exist');

  const content = fs.readFileSync(layoutPath, 'utf8');

  // Verify Slate-950 background
  assert.ok(content.includes('bg-slate-950'), 'MainLayout should have bg-slate-950 background');
  
  // Verify Sidebar inclusion
  assert.ok(content.includes('<Sidebar'), 'MainLayout should include Sidebar component');

  console.log('✅ MainLayout test passed');
} catch (error) {
  console.error('❌ MainLayout test failed:', error.message);
  process.exit(1);
}
