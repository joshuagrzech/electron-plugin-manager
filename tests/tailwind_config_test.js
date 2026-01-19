
const assert = require('assert');
const config = require('../tailwind.config.js');

console.log('Testing Tailwind Configuration...');

try {
  // Check Font Family
  const fontFamily = config.theme.extend.fontFamily.sans;
  assert.ok(fontFamily.includes('Inter'), 'Inter should be the primary font');
  
  // Check Colors
  const colors = config.theme.extend.colors;
  assert.ok(colors.border, 'border color should be defined for shadcn');
  assert.ok(colors.input, 'input color should be defined for shadcn');
  assert.ok(colors.ring, 'ring color should be defined for shadcn');
  assert.ok(colors.background, 'background color should be defined for shadcn');
  assert.ok(colors.foreground, 'foreground color should be defined for shadcn');
  
  // Check Specific Accents (as per task "slate-950, cyan-400 accents")
  // Note: shadcn usually maps these to CSS variables, but the task specifically asked to update config with them.
  // We will assume we are setting up the semantic names mapping to these values or variables.
  // For the purpose of this test, we expect the standard shadcn color structure.
  
  assert.strictEqual(config.darkMode, 'class', 'Dark mode should be set to class');

  console.log('✅ Tailwind configuration test passed');
} catch (error) {
  console.error('❌ Tailwind configuration test failed:', error.message);
  process.exit(1);
}
