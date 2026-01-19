
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const projectRoot = path.resolve(__dirname, '../../');
const presetBrowserPath = path.join(projectRoot, 'src/renderer/src/components/PresetBrowser.tsx');

console.log('Testing Preset Browser Redesign...');

try {
  assert.ok(fs.existsSync(presetBrowserPath), 'PresetBrowser.tsx should exist');
  
  const content = fs.readFileSync(presetBrowserPath, 'utf8');

  // Check for glass morphism utility usage
  const hasGlass = content.includes('bg-card') || content.includes('bg-background');
  assert.ok(hasGlass, 'PresetBrowser should use updated theme colors/classes');

  // Check for Accordion usage (we expect shadcn accordion or custom collapsible)
  // Or at least a list structure that matches the new design
  // Let's check for lucide icons for indicators
  const hasIcons = content.includes('lucide-react');
  assert.ok(hasIcons, 'PresetBrowser should use Lucide icons');

  console.log('✅ Preset Browser redesign test passed');
} catch (error) {
  console.error('❌ Preset Browser redesign test failed:', error.message);
  process.exit(1);
}
