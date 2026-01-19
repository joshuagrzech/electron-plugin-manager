
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const projectRoot = path.resolve(__dirname, '../../');
const pluginTablePath = path.join(projectRoot, 'src/renderer/src/components/PluginTable.tsx');

console.log('Testing Plugin Table Redesign...');

try {
  assert.ok(fs.existsSync(pluginTablePath), 'PluginTable.tsx should exist');
  
  const content = fs.readFileSync(pluginTablePath, 'utf8');

  // Check for card-like structure or updated table styling
  // We expect Framer Motion for animations
  const hasMotion = content.includes('motion.') || content.includes('framer-motion');
  assert.ok(hasMotion, 'PluginTable should use Framer Motion for row/card animations');

  // Check for glow effects or hover states (Tailwind classes)
  const hasGlow = content.includes('hover:shadow') || content.includes('shadow-cyan');
  assert.ok(hasGlow, 'PluginTable should have hover glow effects');

  // Check for Tag Pills integration (shadcn badge or custom pill)
  // Assuming we might use Badge or similar, or just rounded-full
  const hasPills = content.includes('rounded-full') || content.includes('Badge');
  assert.ok(hasPills, 'PluginTable should display tags as pills');

  console.log('✅ Plugin Table redesign test passed');
} catch (error) {
  console.error('❌ Plugin Table redesign test failed:', error.message);
  process.exit(1);
}
