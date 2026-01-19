
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const projectRoot = path.resolve(__dirname, '../../');
const componentPath = path.join(projectRoot, 'src/renderer/src/components/PluginCard.tsx');

console.log('Testing PluginCard Component (Red Phase)...');

try {
  assert.ok(fs.existsSync(componentPath), 'PluginCard.tsx should exist');

  const content = fs.readFileSync(componentPath, 'utf8');

  // 1. Verify Props
  assert.ok(content.includes('interface PluginCardProps'), 'Should define props interface');
  assert.ok(content.includes('plugin: Plugin'), 'Should take a plugin prop');

  // 2. Verify Content Rendering
  assert.ok(content.includes('plugin.name'), 'Should render plugin name');
  assert.ok(content.includes('plugin.manufacturer'), 'Should render manufacturer');
  
  // 3. Verify Visuals
  assert.ok(content.includes('group-hover:scale'), 'Should implement hover scale effect');
  assert.ok(content.includes('bg-slate-900'), 'Should use dark card background');
  assert.ok(content.includes('cyan-400'), 'Should use cyan accents');

  console.log('✅ PluginCard test passed');
} catch (error) {
  console.error('❌ PluginCard test failed:', error.message);
  process.exit(1);
}
