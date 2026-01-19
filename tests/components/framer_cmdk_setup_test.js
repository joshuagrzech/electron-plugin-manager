
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const projectRoot = path.resolve(__dirname, '../../');
const packageJsonPath = path.join(projectRoot, 'package.json');
const packageJson = require(packageJsonPath);

console.log('Testing Framer Motion & cmdk setup...');

try {
  // 1. Check Dependencies
  const dependencies = { ...packageJson.dependencies, ...packageJson.devDependencies };
  assert.ok(dependencies['framer-motion'], 'framer-motion should be installed');
  assert.ok(dependencies['cmdk'], 'cmdk should be installed');

  // 2. Check CommandPalette Component
  const componentPath = path.join(projectRoot, 'src/renderer/src/components/CommandPalette.tsx');
  assert.ok(fs.existsSync(componentPath), 'CommandPalette.tsx should exist');

  // 3. Check imports in the component
  const content = fs.readFileSync(componentPath, 'utf8');
  assert.ok(content.includes('cmdk'), 'CommandPalette should import cmdk');
  
  console.log('✅ Framer Motion & cmdk setup test passed');
} catch (error) {
  console.error('❌ Framer Motion & cmdk setup test failed:', error.message);
  process.exit(1);
}
