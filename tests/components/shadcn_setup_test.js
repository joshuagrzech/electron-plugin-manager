
const fs = require('fs');
const path = require('path');
const assert = require('assert');

const projectRoot = path.resolve(__dirname, '../../');
const packageJsonPath = path.join(projectRoot, 'package.json');
const packageJson = require(packageJsonPath);

console.log('Testing shadcn/ui setup...');

try {
  // 1. Check Dependencies
  const dependencies = { ...packageJson.dependencies, ...packageJson.devDependencies };
  const requiredDeps = [
    'class-variance-authority',
    'clsx',
    'tailwind-merge',
    'tailwindcss-animate',
    '@radix-ui/react-slot'
  ];

  requiredDeps.forEach(dep => {
    assert.ok(dependencies[dep], `Dependency ${dep} should be installed`);
  });

  // 2. Check Utils
  const utilsPath = path.join(projectRoot, 'src/renderer/src/lib/utils.ts');
  assert.ok(fs.existsSync(utilsPath), 'src/renderer/src/lib/utils.ts should exist');

  // 3. Check Button Component
  const buttonPath = path.join(projectRoot, 'src/renderer/src/components/ui/button.tsx');
  assert.ok(fs.existsSync(buttonPath), 'src/renderer/src/components/ui/button.tsx should exist');

  console.log('✅ shadcn/ui setup test passed');
} catch (error) {
  console.error('❌ shadcn/ui setup test failed:', error.message);
  process.exit(1);
}
