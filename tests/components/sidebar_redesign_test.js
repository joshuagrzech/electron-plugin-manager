
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const projectRoot = path.resolve(__dirname, '../../');
const sidebarPath = path.join(projectRoot, 'src/renderer/src/components/Sidebar.tsx');

console.log('Testing Sidebar Component Redesign...');

try {
  assert.ok(fs.existsSync(sidebarPath), 'Sidebar.tsx should exist');
  
  const content = fs.readFileSync(sidebarPath, 'utf8');

  // Check for glass aesthetic
  const hasGlass = content.includes('bg-background/95') || content.includes('backdrop-blur');
  assert.ok(hasGlass, 'Sidebar should use glass background utility');

  // Check for mode-switching placeholders (or general navigation structure)
  const hasNav = content.includes('nav') || content.includes('Button');
  assert.ok(hasNav, 'Sidebar should contain navigation elements');

  // Check for Framer Motion usage
  const hasMotion = content.includes('motion.') || content.includes('framer-motion');
  assert.ok(hasMotion, 'Sidebar should use Framer Motion for animations');

  console.log('✅ Sidebar redesign test passed');
} catch (error) {
  console.error('❌ Sidebar redesign test failed:', error.message);
  process.exit(1);
}
