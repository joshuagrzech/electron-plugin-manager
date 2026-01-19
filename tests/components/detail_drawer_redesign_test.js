
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const projectRoot = path.resolve(__dirname, '../../');
const detailDrawerPath = path.join(projectRoot, 'src/renderer/src/components/DetailDrawer.tsx');

console.log('Testing Detail Drawer Redesign...');

try {
  assert.ok(fs.existsSync(detailDrawerPath), 'DetailDrawer.tsx should exist');
  
  const content = fs.readFileSync(detailDrawerPath, 'utf8');

  // Check for Framer Motion animation (AnimatePresence, motion.div)
  const hasMotion = content.includes('motion.div') || content.includes('AnimatePresence');
  assert.ok(hasMotion, 'DetailDrawer should use Framer Motion for slide-in animation');

  // Check for glass morphism styling
  const hasGlass = content.includes('backdrop-blur') || content.includes('bg-background');
  assert.ok(hasGlass, 'DetailDrawer should use glass morphism styling');

  // Check for updated Close button (e.g., Lucide icon)
  const hasIcon = content.includes('X') && content.includes('lucide-react');
  assert.ok(hasIcon, 'DetailDrawer should use Lucide X icon for closing');

  console.log('✅ Detail Drawer redesign test passed');
} catch (error) {
  console.error('❌ Detail Drawer redesign test failed:', error.message);
  process.exit(1);
}
