const assert = require('assert')
const config = require('../tailwind.config.js')

console.log('Testing Tailwind Theme Specifics (PRD Alignment)...')

try {
  const colors = config.theme.extend.colors

  // Check for the specific PRD colors in the extended theme
  assert.strictEqual(colors.slate[950], '#020617', 'slate-950 should be #020617')
  assert.strictEqual(colors.slate[900], '#0f172a', 'slate-900 should be #0f172a')
  assert.strictEqual(colors.cyan[400], '#22d3ee', 'cyan-400 should be #22d3ee')
  assert.strictEqual(colors.amber[400], '#fbbf24', 'amber-400 should be #fbbf24')
  assert.strictEqual(colors.emerald[400], '#34d399', 'emerald-400 should be #34d399')
  assert.strictEqual(colors.rose[400], '#fb7185', 'rose-400 should be #fb7185')

  console.log('✅ Tailwind theme specifics test passed')
} catch (error) {
  console.error('❌ Tailwind theme specifics test failed:', error.message)
  process.exit(1)
}
